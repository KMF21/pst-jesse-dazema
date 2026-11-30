import type { MetadataRoute } from "next";
import { getBooks } from "@/lib/data";
import { siteUrl } from "@/sanity/env";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl.replace(/\/$/, "");
  const books = await getBooks();
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    ...books.map((b) => ({ url: `${base}/books/${b.slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    { url: `${base}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/terms`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
