import type { MetadataRoute } from "next";
import entries from "./lib/sitemap-entries";

export default function sitemap(): MetadataRoute.Sitemap {
  return entries().map(({url,lastModified,changeFrequency,priority}) => ({
    url, lastModified, changeFrequency, priority
  }));
}
