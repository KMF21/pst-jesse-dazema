import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

const API = "https://api.paystack.co";

function secret(): string | null {
  return process.env.PAYSTACK_SECRET_KEY || null;
}

export function paystackConfigured() {
  return Boolean(secret());
}

type InitInput = {
  email: string;
  amountNaira: number;
  reference: string;
  callbackUrl: string;
  metadata: Record<string, unknown>;
};

/**
 * Starts a transaction. If PAYSTACK_SUBACCOUNT_CODE is set, the payment is split:
 * the pastor's subaccount receives it and bears the Paystack fee
 * (set the subaccount's percentage_charge to 0 when creating it).
 */
export async function initializeTransaction(input: InitInput): Promise<{ authorizationUrl: string } | { error: string }> {
  const key = secret();
  if (!key) return { error: "Payments are not configured yet." };

  const subaccount = process.env.PAYSTACK_SUBACCOUNT_CODE;
  const res = await fetch(`${API}/transaction/initialize`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      email: input.email,
      amount: Math.round(input.amountNaira * 100), // kobo
      currency: "NGN",
      reference: input.reference,
      callback_url: input.callbackUrl,
      metadata: input.metadata,
      ...(subaccount ? { subaccount, bearer: "subaccount" } : {}),
    }),
    cache: "no-store",
  });
  const json = (await res.json().catch(() => null)) as { status?: boolean; message?: string; data?: { authorization_url?: string } } | null;
  if (!res.ok || !json?.status || !json.data?.authorization_url) {
    console.error("[paystack] initialize failed:", res.status, json?.message);
    return { error: "We couldn't start the payment. Please try again." };
  }
  return { authorizationUrl: json.data.authorization_url };
}

export type VerifiedTransaction = {
  status: string;
  reference: string;
  amountNaira: number;
  currency: string;
  channel?: string;
  paidAt?: string;
  email?: string;
  metadata?: { bookSlug?: string; bookTitle?: string; donorName?: string } | null;
};

export async function verifyTransaction(reference: string): Promise<VerifiedTransaction | null> {
  const key = secret();
  if (!key) return null;
  const res = await fetch(`${API}/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${key}` },
    cache: "no-store",
  });
  const json = (await res.json().catch(() => null)) as {
    status?: boolean;
    data?: {
      status: string;
      reference: string;
      amount: number;
      currency: string;
      channel?: string;
      paid_at?: string;
      customer?: { email?: string };
      metadata?: VerifiedTransaction["metadata"] | string;
    };
  } | null;
  if (!res.ok || !json?.status || !json.data) return null;
  const d = json.data;
  return {
    status: d.status,
    reference: d.reference,
    amountNaira: d.amount / 100,
    currency: d.currency,
    channel: d.channel,
    paidAt: d.paid_at,
    email: d.customer?.email,
    metadata: typeof d.metadata === "object" ? d.metadata : null,
  };
}

/** Validates the x-paystack-signature header (HMAC-SHA512 of the raw body with the secret key). */
export function isValidSignature(rawBody: string, signature: string | null): boolean {
  const key = secret();
  if (!key || !signature) return false;
  const expected = createHmac("sha512", key).update(rawBody).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}
