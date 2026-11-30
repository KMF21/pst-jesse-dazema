import { confirmDonation } from "@/lib/server/donations";
import { isValidSignature } from "@/lib/server/paystack";

/**
 * Paystack webhook — records the donation even if the donor closes the tab before the redirect.
 * Set the URL in Paystack Dashboard → Settings → API Keys & Webhooks:
 *   https://<domain>/api/paystack/webhook
 */
export async function POST(req: Request) {
  const raw = await req.text();
  if (!isValidSignature(raw, req.headers.get("x-paystack-signature"))) {
    return new Response("Invalid signature", { status: 401 });
  }

  let event: { event?: string; data?: { reference?: string } };
  try {
    event = JSON.parse(raw);
  } catch {
    return new Response("Bad request", { status: 400 });
  }

  if (event.event === "charge.success" && event.data?.reference?.startsWith("PJD-")) {
    // confirmDonation re-verifies with Paystack before recording anything.
    const result = await confirmDonation(event.data.reference);
    if ("error" in result) console.warn("[webhook] not recorded:", event.data.reference, result.error);
  }

  // Always acknowledge so Paystack doesn't retry endlessly.
  return new Response("ok", { status: 200 });
}
