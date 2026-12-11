import type { Ref } from "react";
import { siGithub } from "simple-icons";
import { contactArtwork, contactLinks, contactPortraitArtwork, contactPortraitMedia } from "./contact";
import { ContactForm } from "./contact-form";

// LinkedIn silhouette from Bootstrap Icons (MIT).
const linkedinPath = "M0 1.146C0 .513.526 0 1.175 0h13.65C15.474 0 16 .513 16 1.146v13.708c0 .633-.526 1.146-1.175 1.146H1.175C.526 16 0 15.487 0 14.854zm4.943 12.248V6.169H2.542v7.225zm-1.2-8.212c.837 0 1.358-.554 1.358-1.248-.015-.709-.52-1.248-1.342-1.248S2.4 3.226 2.4 3.934c0 .694.521 1.248 1.327 1.248zm4.908 8.212V9.359c0-.216.016-.432.08-.586.173-.431.568-.878 1.232-.878.869 0 1.216.662 1.216 1.634v3.865h2.401V9.25c0-2.22-1.184-3.252-2.764-3.252-1.274 0-1.845.7-2.165 1.193v.025h-.016l.016-.025V6.169h-2.4c.03.678 0 7.225 0 7.225z";

function ContactEmblem({ brand }: { brand: "github" | "linkedin" }) {
  const bronze = `contact-${brand}-bronze`;
  const grain = `contact-${brand}-grain`;
  const path = brand === "github" ? siGithub.path : linkedinPath;

  return (
    <svg className="contact-emblem" viewBox={brand === "github" ? "0 0 24 24" : "0 0 16 16"}
      aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={bronze} x1="15%" y1="0%" x2="80%" y2="100%">
          <stop stopColor="#f5c982" />
          <stop offset=".47" stopColor="#bc8044" />
          <stop offset=".64" stopColor="#e3b574" />
          <stop offset="1" stopColor="#a56b38" />
        </linearGradient>
        <pattern id={grain} width="1" height="1" patternContentUnits="objectBoundingBox">
          <image href="/scene/pyramid-masonry.webp" width="1" height="1" preserveAspectRatio="xMidYMid slice" />
        </pattern>
      </defs>
      <path d={path} fill={`url(#${bronze})`} />
      <path d={path} fill={`url(#${grain})`} opacity=".35" />
    </svg>
  );
}

export function ContactChamber({ active, prepared, wallRef }: { active: boolean; prepared: boolean; wallRef: Ref<HTMLDivElement> }) {
  return (
    <section className="contact-chamber absolute inset-0" inert={!active} aria-label="Contact">
      {prepared && <picture className="contact-backdrop absolute inset-0">
        <source media={contactPortraitMedia} srcSet={contactPortraitArtwork} />
        <img src={contactArtwork} alt="" className="size-full object-cover" />
      </picture>}
      <div className="contact-wall" ref={wallRef}>
        {prepared && <>
        <h2 id="contact-title" className="contact-title"><span className="sr-only">Contact</span></h2>
        <div className="contact-controls">
          <ul className="contact-links">
            {contactLinks.map((link) => (
              <li key={link.label}>
                <a href={link.href} target="_blank" rel="noopener noreferrer"
                  aria-label={"emblem" in link ? link.label : "Open résumé PDF"}>
                  {"emblem" in link ? <ContactEmblem brand={link.emblem} /> : (
                    <span className="contact-link-label">{link.label} <span aria-hidden="true">↗</span></span>
                  )}
                </a>
              </li>
            ))}
          </ul>
          <ContactForm />
        </div>
        </>}
      </div>
    </section>
  );
}
