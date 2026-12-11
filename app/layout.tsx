import type { Metadata } from "next";
import { siteUrl } from "./site";
import "@fontsource/rakkas/latin-400.css";
import "@fontsource-variable/tektur";
import "./globals.css";
import "./about-chamber.css";
import "./tech-exhibit.css";
import "./project-exhibit.css";
import "./experience-chamber.css";
import "./certification-chamber.css";
import "./contact-chamber.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
