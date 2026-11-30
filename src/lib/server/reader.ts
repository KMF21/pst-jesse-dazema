import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getBookFile, getReaderMeta } from "@/lib/server/private";

/**
 * Page count + aspect ratios for the reader (no URLs).
 * A book that isn't uploaded yet is only remembered for a minute, so a fresh
 * `pnpm book:upload` shows up almost at once; uploaded books are cached for an hour.
 */
export async function readerMeta(slug: string) {
  "use cache";
  cacheTag(`bookfile:${slug}`);
  let meta: Awaited<ReturnType<typeof getReaderMeta>> = null;
  try {
    meta = await getReaderMeta(slug);
  } catch (error) {
    console.error("[reader] meta failed:", error);
  }
  if (meta) cacheLife("hours");
  else cacheLife("minutes");
  return meta;
}

/** Private CDN URL of one reader page. Server-only — never sent to the browser. */
export async function readerPageUrl(slug: string, page: number) {
  "use cache";
  cacheTag(`bookfile:${slug}`);
  const file = await getBookFile(slug);
  const url = file?.pages?.[page - 1]?.url ?? null;
  if (url) cacheLife("hours");
  else cacheLife("minutes");
  return url;
}
