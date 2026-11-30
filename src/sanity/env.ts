export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "hgkib95v";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-01-01";

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
export const fallbackWhatsApp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "2348163910146";

/** Private dataset holding PDFs, reader page images and donation records. */
export const privateDataset = process.env.NEXT_PUBLIC_SANITY_PRIVATE_DATASET || "library";
