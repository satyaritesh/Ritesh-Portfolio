import type { Ref } from "react";
import { aboutParagraphs } from "./about-content";

const technologies = ["React", "Next.js", "TypeScript", "JavaScript", "MongoDB", "Tailwind CSS"];
const highlights = [
  { number: "3", title: "Featured projects", detail: "Selected portfolio work" },
  { number: "10+", title: "Languages supported", detail: "Code Guru" },
  { number: "6 weeks", title: "Full-stack internship", detail: "IBM SkillsBuild and Edunet" },
  { number: "100", title: "Lighthouse scores", detail: "Performance and accessibility · Infinitus Fest" },
];

export function AboutChamber({ active, prepared, layoutRef }: { active: boolean; prepared: boolean; layoutRef: Ref<HTMLDivElement> }) {
  return (
    <section className="about-chamber absolute inset-0" inert={!active} aria-label="About" data-scroll-layer="interior">
      <div className="about-wall absolute inset-0" aria-hidden="true" data-scroll-layer="interior">
        {prepared && <img src="/scene/about-wall.webp" alt="" className="absolute inset-0 size-full object-cover" />}
      </div>
      <div className="about-wall-shade absolute inset-0" aria-hidden="true" />

      <div className="about-layout" ref={layoutRef} data-scroll-layer="interior">
        {prepared && <>
        <div className="about-text">
          <header className="about-heading">
            <p className="about-kicker micro-label">About me</p>
            <h2 id="about-title" className="about-wordmark section-heading">
              <span className="sr-only">Meet the Engineer</span>
            </h2>
            <p className="about-name">Satya Ritesh Bommisetty</p>
          </header>
          <div className="about-copy">
            {aboutParagraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            <div className="about-tools">
              <p className="micro-label">Tech I work with</p>
              <ul aria-label="Technologies">
                {technologies.map((technology) => <li key={technology}>{technology}</li>)}
              </ul>
            </div>
            <div className="about-actions">
              <a className="about-work micro-label" href="https://github.com/satyaritesh">View my work <span aria-hidden="true">↗</span></a>
              <a className="about-return" href="#entrance">Back to the entrance</a>
              <a className="about-return" href="#second-entrance">Continue deeper</a>
            </div>
          </div>
        </div>
        <figure className="about-portrait">
          <img src="/scene/ritesh-stone-relief.webp" alt="Satya Ritesh Bommisetty as a carved limestone portrait" />
        </figure>
        <dl className="about-highlights" aria-label="Career highlights">
          {highlights.map(({ number, title, detail }) => (
            <div className="about-highlight" key={title}>
              <dt className="micro-label">{title}</dt>
              <dd className="about-highlight-value">{number}</dd>
              <dd className="about-highlight-detail">{detail}</dd>
            </div>
          ))}
        </dl>
        </>}
      </div>
    </section>
  );
}

