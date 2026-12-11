import type { Metadata } from "next";

export const siteUrl = "https://ritesh-bommisetty.vercel.app";
export const fullName = "Satya Ritesh Bommisetty";
export const portfolioPath = "/portfolio";
export const heroArtwork = "/scene/golden-dunes-wide-1672.webp";
export const heroArtworkAlt = "A pyramid rising above golden dunes in Giza";

const socialImage = { url: heroArtwork, width: 1672, height: 941, alt: heroArtworkAlt };

export function pageMetadata(path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      title,
      description,
      url: path,
      siteName: `${fullName} | Portfolio`,
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [socialImage],
    },
  };
}
