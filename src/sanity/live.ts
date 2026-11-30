import { defineLive, type StrictDefinedFetchType } from "next-sanity/live";
import { client } from "./client";

const token = process.env.SANITY_API_READ_TOKEN || undefined;

export const { sanityFetch, SanityLive } = defineLive({
  client,
  serverToken: token,
  browserToken: token,
  strict: true,
});

/**
 * The app's single shared 'use cache' boundary. sanityFetch tags the result
 * so the Live Content API can revalidate it when content changes in the Studio.
 */
export const cachedSanity: StrictDefinedFetchType = async (options) => {
  "use cache";
  return sanityFetch(options);
};

/** Published, stega-free fetch with a fallback if Sanity is unreachable or empty. */
export async function fetchPublished<T>(
  query: string,
  fallback: T,
  params: Record<string, unknown> = {},
): Promise<T> {
  try {
    const { data } = await cachedSanity({ query, params, perspective: "published", stega: false });
    return (data ?? fallback) as T;
  } catch (error) {
    console.error("[sanity] fetch failed, using fallback:", error);
    return fallback;
  }
}
