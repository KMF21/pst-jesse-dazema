"use server";

import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId } from "@/sanity/env";

export type EnquiryInput = {
  name: string;
  contact: string;
  kind: string;
  subject: string;
  message: string;
  /** Honeypot — real visitors never fill this. */
  website?: string;
};

const clip = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

/**
 * Saves a backup copy of a contact-form submission to Sanity.
 * The visitor's message itself is sent through WhatsApp from the browser.
 * Never throws — a failed backup must not block the WhatsApp hand-off.
 */
export async function saveEnquiry(input: EnquiryInput): Promise<{ ok: boolean }> {
  const token = process.env.SANITY_API_WRITE_TOKEN;
  if (!token || input.website) return { ok: false };

  const doc = {
    _type: "enquiry",
    name: clip(input.name, 120),
    contact: clip(input.contact, 120),
    kind: clip(input.kind, 40),
    subject: clip(input.subject, 160),
    message: clip(input.message, 3000),
    submittedAt: new Date().toISOString(),
  };
  if (!doc.name || !doc.message) return { ok: false };

  try {
    const writeClient = createClient({ projectId, dataset, apiVersion, token, useCdn: false });
    await writeClient.create(doc);
    return { ok: true };
  } catch (error) {
    console.error("[enquiry] backup failed:", error);
    return { ok: false };
  }
}
