import "server-only";
import { randomBytes } from "node:crypto";
import { DONATION_DEFAULTS, getBook } from "@/lib/data";
import { privateClient } from "@/lib/server/private";
import { verifyTransaction } from "@/lib/server/paystack";
import { PRIVATE_FILTER, PRIVATE_PREFIX } from "@/sanity/env";

export const DOWNLOAD_LIMIT = 3;
export const DOWNLOAD_WINDOW_HOURS = 72;

export type Donation = {
  _id: string;
  _rev: string;
  reference: string;
  status: string;
  bookSlug: string;
  bookTitle?: string;
  name?: string;
  email?: string;
  amount: number;
  token: string;
  downloadsLeft: number;
  expiresAt: string;
};

/**
 * Verifies a Paystack reference and records the donation once (idempotent —
 * safe to call from both the redirect callback and the webhook).
 * Returns the donation's download token, or null if the payment isn't valid.
 */
export async function confirmDonation(reference: string): Promise<{ token: string } | { error: string }> {
  const client = privateClient();
  if (!client) return { error: "Donations are not configured yet." };

  const id = `${PRIVATE_PREFIX}donation-${reference.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const existing = await client.fetch<{ token: string } | null>(`*[_id == $id][0]{token}`, { id });
  if (existing?.token) return { token: existing.token };

  const tx = await verifyTransaction(reference);
  if (!tx || tx.status !== "success") return { error: "We couldn't confirm this payment." };

  const slug = tx.metadata?.bookSlug;
  const book = slug ? await getBook(slug) : null;
  if (!book) return { error: "We couldn't match this payment to a book." };

  const minimum = book.minimumDonation ?? DONATION_DEFAULTS.minimum;
  if (tx.currency !== "NGN" || tx.amountNaira < minimum) {
    return { error: "This payment is below the minimum donation for this book." };
  }

  const token = randomBytes(24).toString("base64url");
  await client.createIfNotExists({
    _id: id,
    _type: "donation",
    reference: tx.reference,
    status: "success",
    bookSlug: slug,
    bookTitle: book.title,
    name: tx.metadata?.donorName ?? "",
    email: tx.email ?? "",
    amount: tx.amountNaira,
    currency: tx.currency,
    channel: tx.channel ?? "",
    token,
    downloadsLeft: DOWNLOAD_LIMIT,
    paidAt: tx.paidAt ?? new Date().toISOString(),
    expiresAt: new Date(Date.now() + DOWNLOAD_WINDOW_HOURS * 3600_000).toISOString(),
  });

  // If the webhook won the race, return the token it stored.
  const saved = await client.fetch<{ token: string } | null>(`*[_id == $id][0]{token}`, { id });
  return { token: saved?.token ?? token };
}

export async function getDonationByToken(token: string): Promise<Donation | null> {
  const client = privateClient();
  if (!client || !/^[\w-]{20,64}$/.test(token)) return null;
  // "token" is a reserved option name in @sanity/client, so the param is $downloadToken.
  return client.fetch<Donation | null>(
    `*[_type == "donation" && ${PRIVATE_FILTER} && token == $downloadToken][0]{
    _id, _rev, reference, status, bookSlug, bookTitle, name, email, amount, token, downloadsLeft, expiresAt
  }`,
    { downloadToken: token },
  );
}

export function donationUsable(d: Donation): { ok: true } | { ok: false; reason: string } {
  if (d.status !== "success") return { ok: false, reason: "This payment was not completed." };
  if (new Date(d.expiresAt).getTime() < Date.now()) return { ok: false, reason: "This download link has expired." };
  if (d.downloadsLeft <= 0) return { ok: false, reason: "You have used all your downloads for this link." };
  return { ok: true };
}

/** Uses one download. Optimistic lock on _rev so two quick clicks can't both pass on the last download. */
export async function consumeDownload(d: Donation): Promise<boolean> {
  const client = privateClient();
  if (!client) return false;
  try {
    await client.patch(d._id).ifRevisionId(d._rev).dec({ downloadsLeft: 1 }).commit();
    return true;
  } catch {
    return false;
  }
}
