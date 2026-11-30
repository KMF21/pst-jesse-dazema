import "server-only";
import { createDecipheriv } from "node:crypto";

/**
 * Book PDFs are uploaded to Sanity encrypted (AES-256-GCM) by `pnpm book:upload`,
 * because files in a public dataset can be listed by anyone. Only this server,
 * which holds PDF_ENCRYPTION_KEY, can turn them back into a PDF.
 *
 * File layout: "JDPDF1" (6 bytes) · IV (12 bytes) · auth tag (16 bytes) · ciphertext
 */
const MAGIC = Buffer.from("JDPDF1");

function key(): Buffer | null {
  const raw = process.env.PDF_ENCRYPTION_KEY;
  if (!raw) return null;
  const k = Buffer.from(raw, "base64");
  return k.length === 32 ? k : null;
}

export function isEncrypted(buf: Buffer) {
  return buf.length > MAGIC.length + 28 && buf.subarray(0, MAGIC.length).equals(MAGIC);
}

/** Returns the PDF bytes, or null if the file is encrypted and can't be decrypted. */
export function decryptPdf(buf: Buffer): Buffer | null {
  if (!isEncrypted(buf)) return buf; // older, unencrypted upload
  const k = key();
  if (!k) return null;
  const iv = buf.subarray(6, 18);
  const tag = buf.subarray(18, 34);
  try {
    const d = createDecipheriv("aes-256-gcm", k, iv);
    d.setAuthTag(tag);
    return Buffer.concat([d.update(buf.subarray(34)), d.final()]);
  } catch {
    return null;
  }
}

/** Fetches a stored book file from the CDN and returns it as a downloadable PDF response. */
export async function pdfResponse(url: string, fileName: string): Promise<Response | null> {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) return null;
  const pdf = decryptPdf(Buffer.from(await res.arrayBuffer()));
  if (!pdf) return null;
  const safe = fileName.replace(/[^\w.\- ]+/g, "").trim() || "book.pdf";
  return new Response(new Uint8Array(pdf), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Length": String(pdf.length),
      "Content-Disposition": `attachment; filename="${safe}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
