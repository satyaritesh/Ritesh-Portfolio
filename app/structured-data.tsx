import { siteUrl } from "./site";

export const personId = `${siteUrl}/#person`;
export const websiteId = `${siteUrl}/#website`;

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{
      __html: JSON.stringify(data).replace(/</g, "\\u003c"),
    }} />
  );
}
