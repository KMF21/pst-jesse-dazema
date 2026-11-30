import "server-only";
import { createClient, type SanityClient } from "next-sanity";
import { apiVersion, PRIVATE_FILTER, privateDataset, projectId } from "@/sanity/env";

let cached: SanityClient | null = null;

/** Server-only client for the private library records. Returns null if the write token isn't configured. */
export function privateClient(): SanityClient | null {
  const token = process.env.SANITY_API_WRITE_TOKEN;
  if (!token) return null;
  cached ??= createClient({
    projectId,
    dataset: privateDataset,
    apiVersion,
    token,
    useCdn: false,
    perspective: "published",
  });
  return cached;
}

export type BookFile = {
  _id: string;
  title: string;
  bookSlug: string;
  downloadName?: string;
  pageCount?: number;
  pdfUrl?: string;
  pages?: { url: string; width?: number; height?: number }[];
};

export async function getBookFile(slug: string): Promise<BookFile | null> {
  const client = privateClient();
  if (!client) return null;
  return client.fetch<BookFile | null>(
    `*[_type == "bookFile" && ${PRIVATE_FILTER} && bookSlug == $slug][0]{
      _id, title, bookSlug, downloadName, pageCount,
      "pdfUrl": pdf.asset->url,
      "pages": pages[]{"url": asset->url, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height}
    }`,
    { slug },
  );
}

/** Lightweight metadata for the reader: page count and aspect ratios only — never URLs. */
export async function getReaderMeta(slug: string): Promise<{ pageCount: number; ratios: number[] } | null> {
  const file = await getBookFile(slug);
  if (!file?.pages?.length) return null;
  return {
    pageCount: file.pages.length,
    ratios: file.pages.map((p) => (p.width && p.height ? p.height / p.width : 1.414)),
  };
}
