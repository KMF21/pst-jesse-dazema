import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getBookFile, getReaderMeta } from "@/lib/server/private";

/** Page count + aspect ratios for the reader (no URLs). Cached; refreshed hourly. */
export async function readerMeta(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(`bookfile:${slug}`);
  try {
    return await getReaderMeta(slug);
  } catch (error) {
    console.error("[reader] meta failed:", error);
    return null;
  }
}

/** Private CDN URL of one reader page. Server-only — never sent to the browser. */
export async function readerPageUrl(slug: string, page: number) {
  "use cache";
  cacheLife("hours");
  cacheTag(`bookfile:${slug}`);
  const file = await getBookFile(slug);
  return file?.pages?.[page - 1]?.url ?? null;
}
