import { CheckCircle2, Download, Loader2, XCircle } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ButtonLink, buttonClass } from "@/components/ui/Button";
import { donationUsable, getDonationByToken } from "@/lib/server/donations";

export const metadata: Metadata = { title: "Your download", robots: { index: false, follow: false } };

export default function DownloadPage({ params }: PageProps<"/download/[token]">) {
  return (
    <section className="grid min-h-[80dvh] place-items-center bg-cream px-5 pt-28 pb-16">
      <Suspense fallback={<Loader2 className="animate-spin text-accent" size={40} aria-label="Loading" />}>
        <DownloadCard params={params} />
      </Suspense>
    </section>
  );
}

async function DownloadCard({ params }: Pick<PageProps<"/download/[token]">, "params">) {
  const { token } = await params;
  const donation = await getDonationByToken(token);

  if (!donation) {
    return (
      <div className="max-w-md rounded-card bg-paper p-10 text-center shadow-card">
        <XCircle className="mx-auto text-red-500" size={44} aria-hidden />
        <h1 className="mt-4 text-2xl">Link not found</h1>
        <p className="mt-3 text-muted">This download link isn&apos;t valid. Please check the address or contact us with your payment reference.</p>
        <ButtonLink href="/#contact" className="mt-6">
          Contact us
        </ButtonLink>
      </div>
    );
  }

  const usable = donationUsable(donation);
  const expires = new Date(donation.expiresAt).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" });

  return (
    <div className="max-w-lg rounded-card bg-paper p-8 text-center shadow-card md:p-12">
      <CheckCircle2 className="mx-auto text-green-600" size={48} aria-hidden />
      <h1 className="mt-4 text-2xl md:text-3xl">Thank you{donation.name ? `, ${donation.name.split(" ")[0]}` : ""}!</h1>
      <p className="mt-3 text-muted">
        Your donation of <strong className="text-ink">₦{donation.amount.toLocaleString()}</strong> for{" "}
        <strong className="text-ink">{donation.bookTitle}</strong> was received. God bless you.
      </p>

      {usable.ok ? (
        <>
          <a href={`/api/download/${token}`} className={buttonClass("solid", "mt-8 w-full")}>
            <Download size={18} aria-hidden /> Download PDF
          </a>
          <p className="mt-4 text-sm text-muted">
            {donation.downloadsLeft} download{donation.downloadsLeft === 1 ? "" : "s"} left · link valid until {expires}
          </p>
          <p className="mt-6 rounded-xl bg-cream px-4 py-3 text-sm text-brown">
            Bookmark this page — it&apos;s your personal download link.
          </p>
        </>
      ) : (
        <p className="mt-8 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {usable.reason} Please contact us with your reference <span className="font-mono">{donation.reference}</span>.
        </p>
      )}

      <ButtonLink href={`/read/${donation.bookSlug}`} variant="outline" className="mt-6">
        Read online
      </ButtonLink>
    </div>
  );
}
