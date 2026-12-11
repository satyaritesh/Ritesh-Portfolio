import { PyramidHero } from "./pyramid-hero";
import { PortfolioReading, portfolioReadingId } from "./portfolio-reading";
import { projects } from "./projects";
import { JsonLd, personId, websiteId } from "./structured-data";
import { contactLinks } from "./contact";
import { fullName, pageMetadata, siteUrl } from "./site";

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
          ...projects.map((project) => {
            const url = new URL(`/#${project.id}`, siteUrl).href;
            return {
              "@type": "SoftwareSourceCode",
              "@id": url,
              name: project.title,
              description: project.description,
              url,
              codeRepository: project.links.filter(({ href }) => href.startsWith("https://github.com/")).map(({ href }) => href),
              image: new URL(`/scene/projectScreenshots/${project.screenshot}.webp`, siteUrl).href,
              author: { "@id": personId },
              isPartOf: { "@id": websiteId },
            };
          }),
        ],
      }} />
      <PortfolioReading />
      <a className="portfolio-text-link" href={`#${portfolioReadingId}`}>Read the text portfolio</a>
      <noscript>
        <style>{`
          .portfolio-reading { display: block }
          .journey, .portfolio-text-link, .portfolio-cinematic-link { display: none }
        `}</style>
      </noscript>
      <PyramidHero />
    </>
  );
}
