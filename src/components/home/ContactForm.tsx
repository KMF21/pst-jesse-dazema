"use client";

import { Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { saveEnquiry } from "@/app/actions/enquiry";
import { buttonClass } from "@/components/ui/Button";
import { whatsAppLink } from "@/lib/utils";

const KINDS = ["Invitation", "Book enquiry", "Prayer request", "General"];
const field =
  "w-full rounded-xl border border-line bg-paper px-4 py-3 text-[0.95rem] outline-none transition-colors placeholder:text-muted/70 focus:border-accent";

/** Composes the message and opens WhatsApp; also saves a backup copy in Sanity. */
export function ContactForm({ whatsappNumber }: { whatsappNumber: string }) {
  const [sent, setSent] = useState(false);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (new FormData(e.currentTarget).get("website")) return;
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const input = {
      name: data.name ?? "",
      contact: data.contact ?? "",
      kind: data.kind ?? "General",
      subject: data.subject ?? "",
      message: data.message ?? "",
      website: data.website ?? "",
    };

    const text = [
      `*${input.kind}* — via the website`,
      `Name: ${input.name}`,
      input.contact ? `Contact: ${input.contact}` : null,
      input.subject ? `Subject: ${input.subject}` : null,
      "",
      input.message,
    ]
      .filter((l): l is string => typeof l === "string")
      .join("\n");

    // Open WhatsApp first (synchronously, so popup blockers allow it), then back up in the background.
    window.open(whatsAppLink(whatsappNumber, text), "_blank", "noopener,noreferrer");
    void saveEnquiry(input);
    setSent(true);
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4 rounded-card bg-paper p-6 shadow-card md:p-10">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="sr-only" htmlFor="c-name">Your name</label>
        <input id="c-name" name="name" required maxLength={120} placeholder="Your name" className={field} />
        <label className="sr-only" htmlFor="c-contact">Phone or email</label>
        <input id="c-contact" name="contact" maxLength={120} placeholder="Phone or email (optional)" className={field} />
      </div>
      <label className="sr-only" htmlFor="c-kind">Type of enquiry</label>
      <select id="c-kind" name="kind" defaultValue="Invitation" className={field}>
        {KINDS.map((k) => (
          <option key={k}>{k}</option>
        ))}
      </select>
      <label className="sr-only" htmlFor="c-subject">Subject</label>
      <input id="c-subject" name="subject" maxLength={160} placeholder="Subject" className={field} />
      <label className="sr-only" htmlFor="c-message">Message</label>
      <textarea id="c-message" name="message" required rows={6} maxLength={3000} placeholder="Message" className={field} />

      <button type="submit" className={buttonClass("solid", "mt-2 w-full rounded-xl")}>
        <Send size={18} aria-hidden /> Send via WhatsApp
      </button>
      <p role="status" className="text-center text-sm text-muted">
        {sent
          ? "WhatsApp has opened with your message — tap send to deliver it."
          : "Your message opens in WhatsApp, ready to send."}
      </p>
    </form>
  );
}
