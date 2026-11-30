export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "hgkib95v";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-01-01";

/** Public site URL: explicit setting, else Vercel's production domain, else localhost. */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
export const fallbackWhatsApp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "2348062103366";

/** Private dataset holding PDFs, reader page images and donation records. */
export const privateDataset = process.env.NEXT_PUBLIC_SANITY_PRIVATE_DATASET || "library";
