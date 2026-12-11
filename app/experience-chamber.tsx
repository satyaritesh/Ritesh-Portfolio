import type { Ref } from "react";
import { experience } from "./experience";

export function ExperienceChamber({ active, prepared, wallRef }: {
  active: boolean;
  prepared: boolean;
  wallRef: Ref<HTMLDivElement>;
}) {
  return (
    <section className="experience-chamber absolute inset-0" inert={!active} aria-label="Professional Experience">
      <div className="experience-backdrop absolute inset-0" aria-hidden="true">
        {prepared && <img src="/scene/experience-carved-wall.webp" alt="" className="size-full object-cover" />}
      </div>
      <div className="experience-inscription" ref={wallRef}>
        {prepared && <>
        <h2 id="experience-title" className="experience-title"><span className="sr-only">Professional Experience</span></h2>
        <ol className="experience-timeline">
          {experience.map(({ id, organization, role, location, period, highlights }) => (
            <li className="experience-record" key={id}>
              <article aria-labelledby={`experience-${id}`}>
                <div className="experience-role">
                  <h3 id={`experience-${id}`}>{organization}</h3>
                  <p className="experience-job">{role}</p>
                  <p className="experience-meta">
                    <span>{location}</span><span>{period}</span>
                  </p>
                </div>
                <ul className="experience-achievements">
                  {highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                </ul>
              </article>
            </li>
          ))}
        </ol>
        </>}
      </div>
    </section>
  );
}
