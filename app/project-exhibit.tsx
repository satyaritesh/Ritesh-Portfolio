import type { CSSProperties, Ref } from "react";
import { projects, projectStopId, tombFrameOpening } from "./projects";
import { techGroups, techStopId } from "./tech-stack";

export function ProjectExhibit({ active, prepared, details, index, panelRef }: {
  active: boolean;
  prepared: boolean;
  details: boolean;
  index: number;
  panelRef: Ref<HTMLDivElement>;
}) {
  const project = projects[index];
  const screenshot = `/scene/projectScreenshots/${project.screenshot}`;
  const previous = index > 0 ? projectStopId(index - 1) : techStopId(techGroups.length - 1);

  return (
    <section className="project-exhibit absolute inset-0" inert={!active} aria-label="Projects">
      <div className="project-backdrop absolute inset-0" aria-hidden="true">
        {prepared && <img src="/scene/projects-reference.webp" alt="" className="size-full object-cover" />}
      </div>
      {prepared && <h2 className="project-title" id="projects-title"><span className="sr-only">Projects</span></h2>}
      <div className="project-panel" ref={panelRef} data-details={details} inert={!details}
        style={{ "--tomb-aspect": tombFrameOpening.width / tombFrameOpening.height } as CSSProperties}>
        {prepared && <article key={project.id} className="project-entry" aria-labelledby="current-project-title">
          <figure className="project-preview">
            <a href={`${screenshot}.png`} target="_blank" rel="noreferrer" aria-label={`Open full-size ${project.title} screenshot`}>
              <img src={`${screenshot}.webp`} alt={project.screenshotAlt}
                width={1536} height={project.screenshotHeight} />
            </a>
          </figure>
          <div className="project-copy">
            <h3 id="current-project-title" className="section-heading">{project.title}</h3>
            <p>{project.description}</p>
            <p className="project-details">{project.details}</p>
            <div className="project-facts">
              <div>
                <h4 className="micro-label">Engineering Highlights</h4>
                <ul className="project-highlights">
                  {project.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                </ul>
              </div>
              <div>
                <h4 className="micro-label">Tech Stack</h4>
                <ul className="project-stack">
                  {project.stack.map((technology) => <li key={technology}>{technology}</li>)}
                </ul>
              </div>
            </div>
            <ul className="project-links" aria-label="Project links">
              {project.links.map(({ title, href }) => (
                <li key={href}><a href={href} target="_blank" rel="noreferrer">
                  {title} <span aria-hidden="true">↗</span>
                </a></li>
              ))}
            </ul>
          </div>
        </article>}
      </div>
      {prepared && <nav className="tech-index project-index" aria-label="Project tombs">
        <a href={`#${previous}`} aria-label={index ? "Previous project" : "Back to Tech Stack"}><span aria-hidden="true">←</span></a>
        <ol>
          {projects.map(({ id, title }, position) => (
            <li key={id}>
              <a href={`#${projectStopId(position)}`} aria-current={index === position ? "location" : undefined}
                aria-label={title} title={title}>{position + 1}</a>
            </li>
          ))}
        </ol>
        {index < projects.length - 1 ? (
          <a href={`#${projectStopId(index + 1)}`} aria-label="Next project"><span aria-hidden="true">→</span></a>
        ) : <a href="#experience" aria-label="Continue to Experience"><span aria-hidden="true">→</span></a>}
      </nav>}
    </section>
  );
}
