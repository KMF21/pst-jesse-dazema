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
  minimum: number;
  suggested: number;
  quickAmounts: number[];
};

const naira = (n: number) => `₦${n.toLocaleString()}`;
const field =
  "w-full rounded-xl border border-line bg-paper px-4 py-3 text-[0.95rem] outline-none transition-colors placeholder:text-muted/70 focus:border-accent";

/** Leanpub-style: pre-filled suggested amount, quick picks, custom field, enforced minimum. */
export function DonateForm({ slug, title, isFree, minimum, suggested, quickAmounts }: Props) {
  const [amount, setAmount] = useState<string>(String(suggested));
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
  const belowMin = !Number.isFinite(value) || value < minimum;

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
      <fieldset>
        <legend className="font-heading text-lg font-semibold text-brown">Choose your donation</legend>
        <div className="mt-4 flex flex-wrap gap-2">
          {quickAmounts.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => setAmount(String(q))}
              aria-pressed={value === q}
              className={cn(
                "rounded-full border px-5 py-2 font-heading text-sm transition-colors",
                value === q ? "border-accent bg-accent text-white" : "border-line bg-cream-light text-brown hover:border-accent",
              )}
            >
              {naira(q)}
            </button>
          ))}
        </div>
        <label htmlFor="d-amount" className="mt-5 block text-sm text-muted">
          Or enter any amount (minimum {naira(minimum)})
        </label>
        <div className="relative mt-2">
          <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 font-heading text-brown">₦</span>
          <input
            id="d-amount"
            inputMode="numeric"
            pattern="[0-9]*"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
            aria-invalid={belowMin}
            className={cn(field, "pl-9 font-heading text-lg")}
          />
        </div>
      </fieldset>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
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

      <button type="submit" disabled={belowMin || pending} className={buttonClass("solid", "mt-6 w-full disabled:cursor-not-allowed disabled:opacity-60")}>
        <Download size={18} aria-hidden />
        {pending ? "Opening secure payment…" : belowMin ? `Minimum is ${naira(minimum)}` : `Donate ${naira(value)} & download`}
      </button>
      <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-muted">
        <Lock size={12} aria-hidden /> Secure payment by Paystack. You can download the PDF up to 3 times within 72 hours.
      </p>
    </form>
  );
}
