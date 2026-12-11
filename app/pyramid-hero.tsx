"use client";

import { useMotionValue } from "framer-motion";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type Ref } from "react";
import { AboutChamber } from "./about-chamber";
import { CamelLoader } from "./camel-loader";
import { NightSky } from "./night-sky";
import { PyramidInterior } from "./pyramid-interior";
import { TechExhibit } from "./tech-exhibit";
import { techGroups, techStopId } from "./tech-stack";
import { ProjectExhibit } from "./project-exhibit";
import { getProjectStop, projects, projectStopId, tombRevealProgress } from "./projects";
import { ExperienceChamber } from "./experience-chamber";
import { experienceReveal } from "./experience";
import { CertificationChamber } from "./certification-chamber";
import { certificationReveal } from "./certifications";
import { ContactChamber } from "./contact-chamber";
import { contactReveal } from "./contact";
import { fullName, heroArtwork, heroArtworkAlt } from "./site";

const wideSizes = "(min-aspect-ratio: 171/100) 100vw, 171dvh";
const wideSet = `/scene/golden-dunes-wide-1024.webp 1024w, ${heroArtwork} 1672w`;
const portraitMedia = "(max-width: 700px) and (orientation: portrait)";
const portraitSet = "/scene/golden-dunes-portrait-620.webp 620w, /scene/golden-dunes-portrait-941.webp 941w";
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function watchMotionPreference(onChange: () => void) {
  const preference = window.matchMedia(reducedMotionQuery);
  preference.addEventListener("change", onChange);
  return () => preference.removeEventListener("change", onChange);
}

const motionIsReduced = () => window.matchMedia(reducedMotionQuery).matches;
const initialMotionPreference = () => false;
const clampProgress = (value: number) => Math.max(0, Math.min(1, value));

type JourneyPhase = "exterior" | "approach" | "crossing" | "wall" | "entrance" | "walk" | "turn" | "about"
  | "turn-forward" | "second-entrance" | "inner-passage" | "third-entrance" | "tech-room" | "tech-stack"
  | "tech-exit" | "project-hall" | "projects" | "tomb-exit" | "experience-stairs" | "experience-turn" | "experience"
  | "experience-exit" | "certification-passage" | "certification-turn" | "certifications"
  | "certifications-exit" | "exit-passage" | "exit-approach" | "contact";

function Mark() {
  return <span className="pyramid-mark" aria-hidden="true"><i /><i /><i /></span>;
}

function Arrow({ up = false }: { up?: boolean }) {
  return <span className={up ? "arrow arrow-up" : "arrow"} aria-hidden="true" />;
}

const assetStage = { exterior: 0, descent: 1, about: 2, tech: 3, projects: 4, experience: 5, certifications: 6, contact: 7 } as const;

function DesertPhoto({ imageRef }: { imageRef?: Ref<HTMLImageElement> }) {
  return (
    <picture>
      <source media={portraitMedia} sizes="max(100vw, 62dvh)" srcSet={portraitSet} />
      <img ref={imageRef} src={heroArtwork} srcSet={wideSet} sizes={wideSizes} alt={imageRef ? heroArtworkAlt : ""}
        width={1672} height={941}
        fetchPriority={imageRef ? "high" : undefined} className="pyramid-photo absolute inset-0 block size-full" />
    </picture>
  );
}

function DesertWind() {
  const [videoFailed, setVideoFailed] = useState(false);

  return (
    <div className="wind-loop absolute" data-scroll-layer aria-hidden="true">
      {videoFailed ? (
        <img src="/scene/golden-wind-slow.gif" alt="" className="size-full" />
      ) : (
        <video className="size-full" src="/scene/golden-wind-slow.mp4"
          autoPlay loop muted playsInline disablePictureInPicture onError={() => setVideoFailed(true)} />
      )}
    </div>
  );
}

export function PyramidHero() {
  const journey = useRef<HTMLElement>(null);
  const entranceAnchor = useRef<HTMLDivElement>(null);
  const aboutAnchor = useRef<HTMLDivElement>(null);
  const innerPassageAnchor = useRef<HTMLDivElement>(null);
  const techAnchor = useRef<HTMLDivElement>(null);
  const techEndAnchor = useRef<HTMLDivElement>(null);
  const projectsAnchor = useRef<HTMLDivElement>(null);
  const projectEndAnchor = useRef<HTMLDivElement>(null);
  const experienceAnchor = useRef<HTMLDivElement>(null);
  const certificationAnchor = useRef<HTMLDivElement>(null);
  const aboutLayout = useRef<HTMLDivElement>(null);
  const projectLayout = useRef<HTMLDivElement>(null);
  const experienceLayout = useRef<HTMLDivElement>(null);
  const certificationLayout = useRef<HTMLDivElement>(null);
  const contactLayout = useRef<HTMLDivElement>(null);
  const exterior = useRef<HTMLImageElement>(null);
  const chapterStops = useRef({ entrance: .09, about: .17, innerPassage: .24, tech: .32, techEnd: .51, projects: .60, projectEnd: .72, experience: .82, certifications: .91 });
  const fallbackAnimations = useRef<{ animation: Animation; interior: boolean }[]>([]);
  const phaseRef = useRef<JourneyPhase>("exterior");
  const techIndexRef = useRef(0);
  const projectStopRef = useRef({ index: 0, inspecting: true });
  const preparedRef = useRef<number>(assetStage.exterior);
  const [loading, setLoading] = useState(true);
  const [night, setNight] = useState(false);
  const [paused, setPaused] = useState(false);
  const [phase, setPhase] = useState<JourneyPhase>("exterior");
  const [techIndex, setTechIndex] = useState(0);
  const [projectStop, setProjectStop] = useState({ index: 0, inspecting: true });
  const [interiorReady, setInteriorReady] = useState(false);
  const [prepared, setPrepared] = useState<number>(assetStage.exterior);
  const interiorProgress = useMotionValue(0);
  const reduceMotion = useSyncExternalStore(watchMotionPreference, motionIsReduced, initialMotionPreference);
  const still = paused || reduceMotion;
  const inside = phase !== "exterior" && phase !== "approach" && phase !== "crossing" && phase !== "wall";
  const leaving = phase === "crossing" || phase === "wall" || inside;
  const scrollProgress = useRef(0);

  const syncJourney = useCallback((progress: number) => {
    const { entrance, about, innerPassage, tech, techEnd, projects: projectStart, projectEnd, experience, certifications } = chapterStops.current;
    const descent = clampProgress(progress / entrance);
    const interior = clampProgress((progress - entrance) / (about - entrance));
    const onward = clampProgress((progress - about) / (innerPassage - about));
    const arrival = clampProgress((progress - innerPassage) / (tech - innerPassage));
    const exhibit = clampProgress((progress - tech) / (techEnd - tech)) * (techGroups.length - 1);
    const projectArrival = clampProgress((progress - techEnd) / (projectStart - techEnd));
    const projectVisit = clampProgress((progress - projectStart) / (projectEnd - projectStart)) * (projects.length - 1);
    const experienceWalk = clampProgress((progress - projectEnd) / (experience - projectEnd));
    const certificationWalk = clampProgress((progress - experience) / (certifications - experience));
    const contactWalk = clampProgress((progress - certifications) / (1 - certifications));
    // Begin loading each upcoming scene before its camera move. Keep visited scenes ready for backtracking.
    const upcoming = contactWalk >= .08 ? assetStage.contact
      : certificationWalk >= .08 ? assetStage.certifications
      : experienceWalk >= .08 ? assetStage.experience
      : projectArrival >= .08 ? assetStage.projects
      : onward >= .30 ? assetStage.tech
      : descent >= .48 ? assetStage.about
      : descent >= .025 ? assetStage.descent
      : assetStage.exterior;
    if (upcoming > preparedRef.current) {
      preparedRef.current = upcoming;
      setPrepared(upcoming);
    }
    if (!still) interiorProgress.set(interior + onward + arrival + exhibit + projectArrival + projectVisit + experienceWalk + certificationWalk + contactWalk);
    const nextIndex = Math.round(exhibit);
    if (nextIndex !== techIndexRef.current) {
      techIndexRef.current = nextIndex;
      setTechIndex(nextIndex);
    }
    const stop = getProjectStop(projectVisit);
    stop.inspecting ||= still || !interiorReady;
    if (stop.index !== projectStopRef.current.index || stop.inspecting !== projectStopRef.current.inspecting) {
      projectStopRef.current = stop;
      setProjectStop(stop);
    }
    for (const layer of fallbackAnimations.current) {
      layer.animation.currentTime = (layer.interior ? interior : descent) * 1000;
    }

    let next: JourneyPhase = "exterior";
    if (contactWalk >= (still || !interiorReady ? .75 : contactReveal)) next = "contact";
    else if (contactWalk >= .66) next = "exit-approach";
    else if (contactWalk >= .40) next = "exit-passage";
    else if (contactWalk >= .19) next = "certifications-exit";
    else if (certificationWalk >= (still || !interiorReady ? .82 : certificationReveal)) next = "certifications";
    else if (certificationWalk >= .62) next = "certification-turn";
    else if (certificationWalk >= .35) next = "certification-passage";
    else if (certificationWalk >= .19) next = "experience-exit";
    else if (experienceWalk >= (still || !interiorReady ? .75 : experienceReveal)) next = "experience";
    else if (experienceWalk >= .80) next = "experience-turn";
    else if (experienceWalk >= .49) next = "experience-stairs";
    else if (experienceWalk >= .025) next = "tomb-exit";
    else if (projectArrival >= (still || !interiorReady ? .81 : tombRevealProgress)) next = "projects";
    else if (projectArrival >= .60) next = "project-hall";
    else if (projectArrival >= .035) next = "tech-exit";
    else if (arrival >= (still ? .62 : .97)) next = "tech-stack";
    else if (arrival >= .56) next = "tech-room";
    else if (arrival >= .22) next = "third-entrance";
    else if (onward >= .98) next = "inner-passage";
    else if (onward >= .53) next = "second-entrance";
    else if (!still && onward >= .19) next = "turn-forward";
    else if (interior >= (still ? .5 : .90)) next = "about";
    else if (!still && interior >= 0.56) next = "turn";
    else if (!still && interior >= 0.17) next = "walk";
    else if (descent >= (still ? 0.57 : 0.95)) next = "entrance";
    else if (!still && descent >= 0.74) next = "wall";
    else if (!still && descent >= 0.32) next = "crossing";
    else if (!still && descent >= 0.12) next = "approach";
    if (phaseRef.current === next) return;
    phaseRef.current = next;
    setPhase(next);
  }, [interiorProgress, interiorReady, still]);

  useEffect(() => {
    const surface = journey.current;
    if (!surface) return;

    let start = 0;
    let end = 0;
    let frame = 0;
    const sampleScroll = () => {
      frame = 0;
      scrollProgress.current = end > 0 ? clampProgress((window.scrollY - start) / end) : 0;
      syncJourney(scrollProgress.current);
    };
    const queueScroll = () => {
      if (!frame) frame = requestAnimationFrame(sampleScroll);
    };
    const measureChapters = () => {
      start = surface.getBoundingClientRect().top + window.scrollY;
      const entrance = entranceAnchor.current?.offsetTop ?? 0;
      const about = aboutAnchor.current?.offsetTop ?? 0;
      const innerPassage = innerPassageAnchor.current?.offsetTop ?? 0;
      const tech = techAnchor.current?.offsetTop ?? 0;
      const techEnd = techEndAnchor.current?.offsetTop ?? 0;
      const projects = projectsAnchor.current?.offsetTop ?? 0;
      const projectEnd = projectEndAnchor.current?.offsetTop ?? 0;
      const experience = experienceAnchor.current?.offsetTop ?? 0;
      const certifications = certificationAnchor.current?.offsetTop ?? 0;
      end = surface.offsetHeight - document.documentElement.clientHeight;
      if (entrance > 0 && about > entrance && innerPassage > about && tech > innerPassage && techEnd > tech
        && projects > techEnd && projectEnd > projects && experience > projectEnd && certifications > experience && end > certifications) {
        chapterStops.current = {
          entrance: entrance / end, about: about / end, innerPassage: innerPassage / end,
          tech: tech / end, techEnd: techEnd / end, projects: projects / end, projectEnd: projectEnd / end, experience: experience / end,
          certifications: certifications / end,
        };
      }
      queueScroll();
    };
    const observer = new ResizeObserver(measureChapters);
    const returnFromReading = ({ oldURL }: HashChangeEvent) => {
      const previous = document.getElementById(new URL(oldURL).hash.slice(1));
      if (!previous?.closest(".portfolio-reading")) return;

      // The journey has no layout while the reading view is open.
      const anchor = document.getElementById(window.location.hash.slice(1));
      if (!anchor || !surface.contains(anchor)) return;
      anchor.scrollIntoView({ behavior: "instant" });
      measureChapters();
    };
    observer.observe(surface);
    window.addEventListener("resize", measureChapters);
    window.addEventListener("scroll", queueScroll, { passive: true });
    window.addEventListener("hashchange", returnFromReading);
    measureChapters();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", measureChapters);
      window.removeEventListener("scroll", queueScroll);
      window.removeEventListener("hashchange", returnFromReading);
    };
  }, [syncJourney]);

  useEffect(() => {
    const surface = journey.current;
    if (still || !surface || getComputedStyle(surface).getPropertyValue("--native-parallax").trim() === "1") return;

    const layers = surface.querySelectorAll("[data-scroll-layer]");
    fallbackAnimations.current = Array.from(layers).flatMap((layer) => (layer.getAnimations?.() ?? [])
      .filter((animation) => "animationName" in animation && String(animation.animationName).startsWith("journey-"))
      .map((animation) => ({ animation, interior: layer.getAttribute("data-scroll-layer") === "interior" })));
    syncJourney(scrollProgress.current);
    return () => { fallbackAnimations.current = []; };
  }, [phase, prepared, still, syncJourney]);

  useEffect(() => {
    let active = true;
    const reveal = () => {
      window.clearTimeout(timeout);
      if (active) setLoading(false);
    };
    const timeout = window.setTimeout(reveal, 5500);
    const image = exterior.current;
    if (image) void image.decode().then(reveal, reveal);
    else reveal();
    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, []);

  return (
    <main ref={journey} id="exterior" className="journey" data-night={night} data-inside={inside} data-still={still}
      style={{ "--tech-intervals": techGroups.length - 1, "--project-intervals": projects.length - 1 } as CSSProperties}
      data-phase={phase} data-interior={interiorReady && !still ? "ready" : "fallback"}>
      <div className="stage isolate" inert={loading}>
        <div className="scene absolute inset-0" data-scroll-layer>
          <div className="exterior-camera absolute inset-0" data-scroll-layer>
            <div className="photo-plane">
              <DesertPhoto imageRef={exterior} />
              {prepared >= assetStage.descent && <picture className="wall-detail" data-scroll-layer>
                <source media={portraitMedia} srcSet="/scene/pyramid-wall-detail-portrait.webp" />
                <img src="/scene/pyramid-wall-detail-wide.webp" alt="" />
              </picture>}
            </div>
            <div className="desert-travelers" aria-hidden="true">
              <img src="/scene/camel-and-guide.webp" alt="" width={660} height={290} />
            </div>
            <div className="sky-shade absolute inset-0" />
            {night && !inside && <NightSky still={still} />}
            <h1 className="hero-name section-heading" aria-label={fullName} data-scroll-layer>
              <span className="name-given">Satya</span>{" "}
              <span className="name-focus">Ritesh</span>{" "}
              <span className="name-family">Bommisetty</span>
            </h1>
            <div className="photo-plane foreground">
              <DesertPhoto />
              <div className="sky-shade absolute inset-0" />
            </div>
          </div>
          <div className="exterior-vignette absolute inset-0" />
          {!loading && !still && phase === "exterior" && <DesertWind />}
        </div>

        <div className="passage absolute inset-0" aria-hidden="true" data-scroll-layer>
          <div className="passage-camera absolute inset-0" data-scroll-layer="interior">
            {prepared >= assetStage.descent && <img className="passage-photo absolute inset-0 size-full object-cover" alt=""
              src="/scene/pyramid-passage.webp" data-scroll-layer />}
          </div>
          <PyramidInterior enabled={!reduceMotion && prepared >= assetStage.descent} animate={!loading && !still && (inside || phase === "wall")}
            progress={interiorProgress} onReady={setInteriorReady} aboutLayout={aboutLayout} projectLayout={projectLayout}
            experienceLayout={experienceLayout} certificationLayout={certificationLayout} contactLayout={contactLayout} />
          <div className="passage-exit absolute inset-0">
            {prepared >= assetStage.about && <img src="/scene/second-passage.webp" alt="" className="size-full object-cover" />}
          </div>
          <div className="passage-vignette absolute inset-0" />
        </div>
        <AboutChamber prepared={prepared >= assetStage.about} active={phase === "about"} layoutRef={aboutLayout} />
        <TechExhibit prepared={prepared >= assetStage.tech} active={phase === "tech-stack"} index={techIndex} />
        <ProjectExhibit prepared={prepared >= assetStage.projects} active={phase === "projects"} details={phase === "projects" && projectStop.inspecting}
          index={projectStop.index} panelRef={projectLayout} />
        <ExperienceChamber prepared={prepared >= assetStage.experience} active={phase === "experience"} wallRef={experienceLayout} />
        <CertificationChamber prepared={prepared >= assetStage.certifications} active={phase === "certifications"} wallRef={certificationLayout} />
        <ContactChamber prepared={prepared >= assetStage.contact} active={phase === "contact"} wallRef={contactLayout} />

        {!still && prepared >= assetStage.descent && (
          <div className="storm absolute inset-0" aria-hidden="true" data-scroll-layer>
            <div className="storm-clouds absolute" data-scroll-layer>
              <div className="storm-texture absolute inset-0" />
            </div>
            <div className="storm-grains absolute" />
            <div className="storm-grains storm-grains-near absolute" />
          </div>
        )}

        <div className="scene-frame pointer-events-none absolute" aria-hidden="true"><i /><i /><i /><i /></div>

        <header className="masthead flex items-center justify-between">
          <a href="#exterior" className="wordmark inline-flex items-center" aria-label="SRB. Back to the exterior">
            <Mark /> <span>SRB<span className="wordmark-period">.</span></span>
          </a>
          <div className="flex items-center gap-2 sm:gap-3">
            <button className="scene-control motion-control" type="button" onClick={() => setPaused(!paused)}
              hidden={reduceMotion} aria-label={paused ? "Resume motion" : "Pause motion"} title={paused ? "Resume motion" : "Pause motion"}>
              <span className={paused ? "play-icon" : "pause-icon"} aria-hidden="true" />
            </button>
            <button className="scene-control night-control" type="button" onClick={() => setNight(!night)} aria-pressed={night}>
              <span className={night ? "sun-icon" : "moon-icon"} aria-hidden="true" />
              <span>{night ? "Night on" : "Night"}</span>
            </button>
          </div>
        </header>

        <div className="exterior-actions absolute inset-x-0 bottom-0" inert={leaving} data-scroll-layer>
          <div className="hero-action">
            <a className="journey-link micro-label" href="#entrance">
              Enter the pyramid <span className="journey-arrow"><Arrow /></span>
            </a>
            <p className="action-hint">Scroll to descend</p>
          </div>
          <div className="scene-location micro-label"><span /> Giza, Egypt</div>
        </div>

        <div className="entrance-prompt absolute inset-x-0 bottom-0" data-scroll-layer="interior">
          <section className="entrance-actions" inert={phase !== "entrance"} aria-labelledby="entrance-title" data-scroll-layer>
            <h2 id="entrance-title" className="section-heading">Inside the pyramid</h2>
            <a className="journey-link micro-label" href="#about">
              Continue inside <span className="journey-arrow"><Arrow /></span>
            </a>
            <a className="entrance-return" href="#exterior">Back to the surface</a>
          </section>
        </div>

        <div className="scene-meter micro-label" aria-hidden="true">
          <span>{phase === "contact" ? "Contact"
            : phase === "exit-approach" ? "Exit"
            : phase === "certifications" || phase === "certification-turn" ? "Certifications"
            : phase === "experience" || phase === "experience-turn" ? "Experience"
            : phase === "projects" || phase === "project-hall" ? "Projects"
            : phase === "tech-stack" || phase === "tech-room" ? "Tech Stack" : phase === "about" ? "About"
            : phase === "entrance" ? "Entrance" : phase === "second-entrance" ? "Second entrance"
            : phase === "third-entrance" ? "Third entrance" : inside ? "Passage" : "Exterior"}</span>
          <span className="meter-track"><i data-scroll-layer /></span>
        </div>
      </div>
      <div ref={entranceAnchor} id="entrance" className="entrance-anchor" aria-hidden="true" />
      <div ref={aboutAnchor} id="about" className="about-anchor" aria-hidden="true" />
      <div id="second-entrance" className="second-entrance-anchor" aria-hidden="true" />
      <div ref={innerPassageAnchor} className="inner-passage-anchor" aria-hidden="true" />
      {techGroups.map(({ id }, index) => (
        <div key={id} id={techStopId(index)} ref={index === 0 ? techAnchor : index === techGroups.length - 1 ? techEndAnchor : undefined}
          className="tech-stop-anchor"
          style={{ "--tech-stop": index } as CSSProperties} aria-hidden="true" />
      ))}
      {projects.map(({ id }, index) => (
        <div key={id} id={projectStopId(index)} ref={index === 0 ? projectsAnchor : index === projects.length - 1 ? projectEndAnchor : undefined}
          className="project-stop-anchor"
          style={{ "--project-stop": index } as CSSProperties} aria-hidden="true" />
      ))}
      <div ref={experienceAnchor} id="experience" className="experience-anchor" aria-hidden="true" />
      <div ref={certificationAnchor} id="certifications" className="certification-anchor" aria-hidden="true" />
      <div id="contact" className="contact-anchor" aria-hidden="true" />
      <CamelLoader loading={loading} still={still} />
    </main>
  );
}
