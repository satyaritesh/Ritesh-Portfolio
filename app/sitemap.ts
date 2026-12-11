import type { MetadataRoute } from "next";
import { portfolioPath, siteUrl } from "./site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", portfolioPath].map((path) => ({ url: new URL(path, siteUrl).href }));
}
