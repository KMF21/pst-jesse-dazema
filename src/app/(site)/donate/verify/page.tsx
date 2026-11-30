import { Loader2, XCircle } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { confirmDonation } from "@/lib/server/donations";

export const metadata: Metadata = { title: "Confirming your donation", robots: { index: false } };

/** Paystack redirects here with ?reference=… after checkout. */
export default function VerifyPage({ searchParams }: PageProps<"/donate/verify">) {
  return (
    <section className="grid min-h-[80dvh] place-items-center bg-cream px-5 pt-28 pb-16">
      <Suspense
        fallback={
          <div className="text-center">
            <Loader2 className="mx-auto animate-spin text-accent" size={40} aria-hidden />
            <p className="mt-4 font-heading text-lg text-brown">Confirming your donation…</p>
          </div>
        }
      >
        <Verify searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function Verify({ searchParams }: Pick<PageProps<"/donate/verify">, "searchParams">) {
  const sp = await searchParams;
  const raw = sp.reference ?? sp.trxref;
  const reference = Array.isArray(raw) ? raw[0] : raw;

  const result = reference ? await confirmDonation(reference) : { error: "No payment reference was provided." };
  if ("token" in result) redirect(`/download/${result.token}`);

  return (
    <div className="max-w-md rounded-card bg-paper p-10 text-center shadow-card">
      <XCircle className="mx-auto text-red-500" size={44} aria-hidden />
      <h1 className="mt-4 text-2xl">We couldn&apos;t confirm your payment</h1>
      <p className="mt-3 text-muted">{result.error}</p>
      {reference && (
        <p className="mt-4 rounded-xl bg-cream px-4 py-2 font-mono text-sm text-brown">Reference: {reference}</p>
      )}
      <p className="mt-4 text-sm text-muted">
        If you were charged, please contact us with this reference and we&apos;ll sort it out quickly.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/#books">Back to the books</ButtonLink>
        <ButtonLink href="/#contact" variant="outline">
          Contact us
        </ButtonLink>
      </div>
    </div>
  );
}
