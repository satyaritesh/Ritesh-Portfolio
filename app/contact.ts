const mailbox = "satyariteshb";
const mailDomain = "gmail.com";

export const contactLinks = [
  { label: "GitHub", href: "https://github.com/satyaritesh", emblem: "github", external: true },
  { label: "LinkedIn", href: "https://linkedin.com/in/ritesh-naidu-6542b6291", emblem: "linkedin", external: true },
  { label: "Email me", href: `mailto:${mailbox}@${mailDomain}`, detail: [`${mailbox}@`, mailDomain], external: false },
  { label: "Résumé", href: "/Satya_Ritesh_Bommisetty_Software_Engineering_Intern_Resume.pdf", detail: ["PDF"], external: true },
] as const;

export const contactReveal = .87;
export const contactExit = { z: -58.30, width: 10.5, height: 5.91 };

export function contactDistance(aspect: number, fov: number) {
  const horizontal = 2 * Math.tan(fov * Math.PI / 360) * aspect;
  return aspect < 4 / 3 ? 5.76 : Math.max(6.25, Math.min(7.10, 9.6 / horizontal));
}
