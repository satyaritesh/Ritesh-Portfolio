import { techGroups, techStopId } from "./tech-stack";

export function TechExhibit({ active, prepared, index }: { active: boolean; prepared: boolean; index: number }) {
  if (!prepared) return null;
  const group = techGroups[index];
  return (
    <section className="tech-exhibit absolute inset-0" inert={!active} aria-labelledby="tech-title">
      <div className="tech-fallback absolute inset-0" aria-hidden="true">
        <img src="/scene/tech-stack-reference.webp" alt="" className="size-full object-cover" />
      </div>
      <h2 id="tech-title" className="tech-title"><span className="sr-only">Tech Stack</span></h2>
      <div className="tech-station" aria-live="polite" aria-atomic="true">
        <div className="tech-fallback-marks" aria-hidden="true">
          {group.tools.map(({ name, path, monogram }) => (
            <span key={name}>
              {path ? <svg focusable="false" viewBox="0 0 24 24"><path d={path} /></svg> : monogram}
            </span>
          ))}
        </div>
        <h3 className="section-heading">{group.title}</h3>
        <p>{group.description}</p>
        <ul className="tech-names" aria-label="Technologies">
          {group.tools.map(({ name }) => <li key={name}>{name}</li>)}
        </ul>
      </div>
      <nav className="tech-index" aria-label="Tech stack groups">
        <a href={index > 0 ? `#${techStopId(index - 1)}` : "#about"} aria-label={index > 0 ? "Previous tech group" : "Back to About"}>
          <span aria-hidden="true">←</span>
        </a>
        <ol>
          {techGroups.map(({ id, title }, position) => (
            <li key={id}>
              <a href={`#${techStopId(position)}`} aria-label={title} title={title}
                aria-current={index === position ? "location" : undefined}>{position + 1}</a>
            </li>
          ))}
        </ol>
        {index < techGroups.length - 1 ? (
          <a href={`#${techStopId(index + 1)}`} aria-label="Next tech group"><span aria-hidden="true">→</span></a>
        ) : (
          <a href="#projects" aria-label="Continue to Projects"><span aria-hidden="true">→</span></a>
        )}
      </nav>
    </section>
  );
}
