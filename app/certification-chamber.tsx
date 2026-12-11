import type { Ref } from "react";
import { certificates, certificationGalleryArt, certificationMobileArt, certificationMobileMedia } from "./certifications";

export function CertificationChamber({ active, prepared, wallRef }: { active: boolean; prepared: boolean; wallRef: Ref<HTMLDivElement> }) {
  return (
    <section className="certification-chamber absolute inset-0" inert={!active} aria-label="Certifications">
      {prepared && <picture className="certification-backdrop absolute inset-0">
        <source media={certificationMobileMedia} srcSet={certificationMobileArt} />
        <img src={certificationGalleryArt} alt="" className="size-full object-cover" />
      </picture>}
      <div className="certification-wall" ref={wallRef}>
        {prepared && <>
        <h2 id="certification-title" className="certification-title"><span className="sr-only">Certifications</span></h2>
        <ul className="certificate-list">
          {certificates.map(({ id, title, label, issuer, issued, preview, pdf }) => (
            <li className="certificate-entry" key={id}>
              <a className="certificate-link" href={pdf} target="_blank" rel="noopener noreferrer"
                aria-label={`${title} certificate, PDF opens in a new tab`}>
                <span className="certificate-paper">
                  <img src={preview} alt="" width="650" height="503" />
                </span>
                <span className="certificate-caption">
                  <span className="certificate-issuer">{issuer} <span aria-hidden="true">·</span> {issued}</span>
                  <span className="certificate-name">{label}</span>
                  <span className="certificate-action">View PDF <span aria-hidden="true">↗</span></span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        </>}
      </div>
    </section>
  );
}
