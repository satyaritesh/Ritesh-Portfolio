const directory = "/scene/certifications";

export const certificationGalleryArt = "/scene/certifications-gallery.webp";
export const certificationMobileArt = "/scene/certifications-gallery-mobile.webp";
export const certificationMobileMedia = "(max-width: 700px) and (orientation: portrait)";

export const certificates = [
  {
    id: "oracle-java",
    title: "Oracle Certified Professional, Java SE 17 Developer",
    label: "Java SE 17 Developer",
    issuer: "Oracle University",
    issued: "March 2026",
    preview: `${directory}/oracle-java.webp`,
    pdf: `${directory}/Java-eCertificate.pdf`,
  },
  {
    id: "mongodb-developer",
    title: "MongoDB Associate Developer",
    label: "Associate Developer",
    issuer: "MongoDB",
    issued: "April 2026",
    preview: `${directory}/mongodb-developer.webp`,
    pdf: `${directory}/MongoDBAssociateDeveloper_Badge20260501-31-qlczvj.pdf`,
  },
  {
    id: "sap-generative-ai",
    title: "SAP Certified - SAP Generative AI Developer",
    label: "Generative AI Developer",
    issuer: "SAP",
    issued: "May 2026",
    preview: `${directory}/sap-generative-ai.webp`,
    pdf: `${directory}/SAP2024Certification_Ritesh.pdf`,
  },
] as const;

export const certificationReveal = .89;
export const certificationGallery = {
  x: -10.75,
  z: -46.12,
  width: 10.6,
  height: 5.97,
};
export const certificationHallEnd = certificationGallery.z - 3.15;

export function certificationView(aspect: number, fov: number) {
  const compact = aspect < 1.2;
  const vertical = 2 * Math.tan(fov * Math.PI / 360);
  const distance = compact ? 5.3 : Math.max(6.16, 8.85 / (vertical * aspect));
  return { compact, distance, viewHeight: distance * vertical };
}
