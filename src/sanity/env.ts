export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "hgkib95v";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-01-01";

/** Public site URL: explicit setting, else Vercel's production domain, else localhost. */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
export const fallbackWhatsApp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "2348062103366";

/**
 * Private records (book files and donations) live in the main dataset under IDs that
 * start with "library." — Sanity never returns documents with a dot in their ID without
 * a token, on every plan. PDFs are stored encrypted (see src/lib/server/pdf-crypto.ts).
 */
export const privateDataset = dataset;
export const PRIVATE_PREFIX = "library.";
/** GROQ filter that matches only private library records. */
export const PRIVATE_FILTER = `_id in path("library.**")`;
