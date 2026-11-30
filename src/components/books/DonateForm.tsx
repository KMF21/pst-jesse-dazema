"use client";

import { Download, Lock } from "lucide-react";
import { useState, useTransition, type FormEvent } from "react";
import { startDonation } from "@/app/actions/donate";
import { buttonClass } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type Props = {
  slug: string;
  title: string;
  isFree?: boolean;
};

const field =
  "w-full rounded-xl border border-line bg-paper px-4 py-3 text-[0.95rem] outline-none transition-colors placeholder:text-muted/70 focus:border-accent";

/** A single voluntary amount — no suggested figures. The server checks any floor quietly. */
export function DonateForm({ slug, title, isFree }: Props) {
  const [amount, setAmount] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (isFree) {
    return (
      <div className="rounded-card bg-paper p-6 text-center shadow-card md:p-10">
        <p className="text-lg">This book is a free download.</p>
        <a href={`/api/download/free/${slug}`} className={buttonClass("solid", "mt-6")}>
          <Download size={18} aria-hidden /> Download PDF
        </a>
      </div>
    );
  }

  const value = Math.floor(Number(amount));
  const hasAmount = amount !== "" && Number.isFinite(value) && value > 0;

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const data = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await startDonation({
        slug,
        name: String(data.get("name") ?? ""),
        email: String(data.get("email") ?? ""),
        amount: value,
      });
      if (res.ok) window.location.assign(res.url);
      else setError(res.error);
    });
  }

  return (
    <form onSubmit={onSubmit} className="rounded-card bg-paper p-6 shadow-card md:p-10" aria-label={`Donate to download ${title}`}>
      <label htmlFor="d-amount" className="font-heading text-lg font-semibold text-brown">
        Your donation
      </label>
      <p className="mt-1 text-sm text-muted">Give whatever is on your heart.</p>
      <div className="relative mt-4">
        <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 font-heading text-lg text-brown">₦</span>
        <input
          id="d-amount"
          inputMode="numeric"
          pattern="[0-9]*"
          required
          value={amount}
          onChange={(e) => {
            setAmount(e.target.value.replace(/\D/g, ""));
            setError(null);
          }}
          placeholder="Enter amount"
          className={cn(field, "pl-9 font-heading text-lg")}
        />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="d-name" className="sr-only">Your name</label>
          <input id="d-name" name="name" required maxLength={120} autoComplete="name" placeholder="Your name" className={field} />
        </div>
        <div>
          <label htmlFor="d-email" className="sr-only">Email</label>
          <input id="d-email" name="email" type="email" required maxLength={160} autoComplete="email" placeholder="Email (for your receipt)" className={field} />
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <button type="submit" disabled={!hasAmount || pending} className={buttonClass("solid", "mt-6 w-full disabled:cursor-not-allowed disabled:opacity-60")}>
        <Download size={18} aria-hidden />
        {pending ? "Opening secure payment…" : hasAmount ? `Donate ₦${value.toLocaleString()} & download` : "Donate & download"}
      </button>
      <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-muted">
        <Lock size={12} aria-hidden /> Secure payment by Paystack. You can download the PDF up to 3 times within 72 hours.
      </p>
    </form>
  );
}
