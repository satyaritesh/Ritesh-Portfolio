export const contactLinks = [
  { label: "GitHub", href: "https://github.com/satyaritesh", emblem: "github" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/satyaritesh", emblem: "linkedin" },
  { label: "Résumé", href: "/Satya_Ritesh_Bommisetty_Software_Engineering_Intern_Resume.pdf" },
] as const;

export const contactFieldLimits = { name: 100, email: 254, company: 120, subject: 150, message: 4000 } as const;
export const contactArtwork = "/scene/contact-message-exit.webp";
export const contactPortraitArtwork = "/scene/contact-message-exit-portrait.webp";
export const contactPortraitMedia = "(orientation: portrait)";
export const contactWideMedia = "(min-width: 850px) and (min-height: 590px) and (min-aspect-ratio: 3/2)";

export const contactReveal = .87;
export const contactExit = { z: -58.30, width: 10.5, height: 5.91 };

export function contactDistance(aspect: number, fov: number) {
  const horizontal = 2 * Math.tan(fov * Math.PI / 360) * aspect;
  return aspect < 4 / 3 ? 5.76 : Math.max(6.25, Math.min(7.10, 9.6 / horizontal));
}
