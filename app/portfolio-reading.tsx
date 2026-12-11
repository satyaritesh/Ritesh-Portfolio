import { aboutParagraphs } from "./about-content";
import { certificates } from "./certifications";
import { contactLinks } from "./contact";
import { experience } from "./experience";
import { projects } from "./projects";
import { fullName } from "./site";
import { techGroups } from "./tech-stack";

export const portfolioReadingId = "read-portfolio";

const sections = [
  ["read-about", "About"],
  ["read-tech-stack", "Tech Stack"],
  ["read-projects", "Projects"],
  ["read-experience", "Experience"],
  ["read-certifications", "Certifications"],
  ["read-contact", "Contact"],
];

const sectionClass = "mt-10 border-t border-[#e4b87a]/30 pt-6";
const headingClass = "section-heading mb-4 text-3xl text-[#e4b87a]";
const linkClass = "text-[#f8d7a2] underline underline-offset-4 hover:text-white";

export function PortfolioReading() {
  return (
    <div className="portfolio-reading mx-auto max-w-4xl px-6 py-10 leading-relaxed sm:px-10"
      id={portfolioReadingId} role="main" aria-labelledby="reading-title" tabIndex={-1}>
      <header>
        <a className={`${linkClass} portfolio-cinematic-link`} href="#exterior">Explore the cinematic portfolio</a>
        <h1 className="section-heading mt-6 text-4xl sm:text-5xl" id="reading-title">{fullName}</h1>
        <p className="mt-2">Software engineering portfolio</p>
      </header>

      <nav className="mt-6" aria-label="Portfolio sections">
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          {sections.map(([id, label]) => (
            <li key={id}><a className={linkClass} href={`#${id}`}>{label}</a></li>
          ))}
        </ul>
      </nav>

      <section className={sectionClass} aria-labelledby="read-about">
        <h2 className={headingClass} id="read-about" tabIndex={-1}>About</h2>
        {aboutParagraphs.map((paragraph) => <p className="mb-3" key={paragraph}>{paragraph}</p>)}
      </section>

      <section className={sectionClass} aria-labelledby="read-tech-stack">
        <h2 className={headingClass} id="read-tech-stack" tabIndex={-1}>Tech Stack</h2>
        <div className="grid gap-6 sm:grid-cols-2">
          {techGroups.map(({ id, title, description, tools }) => (
            <div key={id}>
              <h3 className="section-heading text-xl">{title}</h3>
              <p>{description}</p>
              <p className="mt-1 text-[#f8d7a2]">{tools.map(({ name }) => name).join(", ")}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={sectionClass} aria-labelledby="read-projects">
        <h2 className={headingClass} id="read-projects" tabIndex={-1}>Projects</h2>
        {projects.map((project) => (
          <article className="mb-8" key={project.id} aria-labelledby={project.id}>
            <h3 className="section-heading text-2xl" id={project.id} tabIndex={-1}>{project.title}</h3>
            <p>{project.description}</p>
            <p className="mt-2">{project.details}</p>
            <ul className="mt-2 list-disc pl-5">
              {project.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
            </ul>
            <p className="mt-2"><strong>Technologies</strong> · {project.stack.join(", ")}</p>
            <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
              {project.links.map(({ title, href }) => (
                <li key={href}><a className={linkClass} href={href}>{title}<span className="sr-only"> for {project.title}</span></a></li>
              ))}
              <li><a className={linkClass} href={`/scene/projectScreenshots/${project.screenshot}.png`}>View {project.title} screenshot</a></li>
            </ul>
          </article>
        ))}
      </section>

      <section className={sectionClass} aria-labelledby="read-experience">
        <h2 className={headingClass} id="read-experience" tabIndex={-1}>Professional Experience</h2>
        {experience.map(({ id, organization, role, location, period, highlights }) => (
          <article className="mb-6" key={id}>
            <h3 className="section-heading text-xl">{role}</h3>
            <p>{organization} · {location} · {period}</p>
            <ul className="mt-2 list-disc pl-5">
              {highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
            </ul>
          </article>
        ))}
      </section>

      <section className={sectionClass} aria-labelledby="read-certifications">
        <h2 className={headingClass} id="read-certifications" tabIndex={-1}>Certifications</h2>
        <ul className="space-y-4">
          {certificates.map(({ id, title, issuer, issued, pdf }) => (
            <li key={id}>
              <a className={linkClass} href={pdf}>{title} (PDF)</a>
              <p>{issuer} · {issued}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className={sectionClass} aria-labelledby="read-contact">
        <h2 className={headingClass} id="read-contact" tabIndex={-1}>Contact</h2>
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          {contactLinks.map(({ href, label }) => <li key={href}><a className={linkClass} href={href}>{label}</a></li>)}
          <li className="portfolio-cinematic-link"><a className={linkClass} href="#contact">Open the contact form</a></li>
        </ul>
      </section>
    </div>
  );
}
