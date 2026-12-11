import Link from "next/link";
import { PyramidHero } from "./pyramid-hero";
import { JsonLd, personId, websiteId } from "./structured-data";
import { contactLinks } from "./contact";
import { fullName, pageMetadata, portfolioPath, siteUrl } from "./site";

export const metadata = pageMetadata(
  "/",
  `${fullName} | Software Engineering Portfolio`,
  "Explore Satya Ritesh Bommisetty’s software engineering portfolio, featuring full-stack web applications, real-time systems, and serverless cloud computing projects.",
);

export default function Page() {
  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Person",
            "@id": personId,
            name: fullName,
            url: siteUrl,
            description: "Full-stack developer and Computer Science and Engineering student at SRM University, AP.",
            sameAs: contactLinks.filter(({ href }) => href.startsWith("https://")).map(({ href }) => href),
            knowsAbout: ["Software engineering", "Full-stack web development", "Real-time systems", "Serverless cloud computing"],
          },
          {
            "@type": "WebSite",
            "@id": websiteId,
            name: `${fullName} | Portfolio`,
            url: siteUrl,
            inLanguage: "en",
            author: { "@id": personId },
          },
        ],
      }} />
      <Link href={portfolioPath} prefetch={false} className="portfolio-text-link">Read the text portfolio</Link>
      <noscript>
        <style>{".journey { display: none } .portfolio-text-link { position: static; clip-path: none; inline-size: auto; block-size: auto; padding: 1rem; display: inline-block }"}</style>
      </noscript>
      <PyramidHero />
    </>
  );
}
