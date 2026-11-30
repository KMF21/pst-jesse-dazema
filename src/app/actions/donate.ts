"use server";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { DONATION_DEFAULTS, getBook } from "@/lib/data";
import { initializeTransaction } from "@/lib/server/paystack";

export type DonateResult = { ok: true; url: string } | { ok: false; error: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function baseUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL && !process.env.NEXT_PUBLIC_SITE_URL.includes("localhost")) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  }
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

/** Validates the donation server-side (never trusting the browser's amount) and returns the Paystack checkout URL. */
export async function startDonation(input: { slug: string; name: string; email: string; amount: number }): Promise<DonateResult> {
  const name = String(input.name ?? "").trim().slice(0, 120);
  const email = String(input.email ?? "").trim().toLowerCase().slice(0, 160);
  const amount = Math.floor(Number(input.amount));

  if (!name) return { ok: false, error: "Please enter your name." };
  if (!EMAIL_RE.test(email)) return { ok: false, error: "Please enter a valid email address." };

  const book = await getBook(String(input.slug ?? ""));
  if (!book || book._id.startsWith("ph-")) return { ok: false, error: "This book isn't available for download yet." };
  if (book.isFree) return { ok: false, error: "This book is a free download." };

  const minimum = book.minimumDonation ?? DONATION_DEFAULTS.minimum;
  if (!Number.isFinite(amount) || amount < minimum) {
    return { ok: false, error: `Please enter at least ₦${minimum.toLocaleString()} to download this book.` };
  }
  if (amount > 10_000_000) return { ok: false, error: "Please enter a smaller amount." };

  const reference = `PJD-${randomUUID().replace(/-/g, "").slice(0, 16)}`;
  const result = await initializeTransaction({
    email,
    amountNaira: amount,
    reference,
    callbackUrl: `${await baseUrl()}/donate/verify`,
    metadata: {
      bookSlug: book.slug,
      bookTitle: book.title,
      donorName: name,
      custom_fields: [
        { display_name: "Book", variable_name: "book", value: book.title },
        { display_name: "Donor", variable_name: "donor", value: name },
      ],
    },
  });

  return "authorizationUrl" in result ? { ok: true, url: result.authorizationUrl } : { ok: false, error: result.error };
}
