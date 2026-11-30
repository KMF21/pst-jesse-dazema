#!/usr/bin/env node
/**
 * Upload a book PDF (encrypted) and its reader page images to Sanity, as a private
 * "library." record in the main dataset.
 *
 * Usage:
 *   npm run book:upload -- --file ./books/walking-in-faith.pdf --slug walking-in-faith --title "Walking in Faith"
 *
 * Options:
 *   --file           Path to the PDF (required)
 *   --slug           The book's slug in the Content workspace (required)
 *   --title          Title for the Library record (defaults to the slug)
 *   --download-name  File name donors receive (defaults to <slug>.pdf)
 *   --width          Reader page width in px (default 1200)
 *   --out <dir>      Dry run: render pages into a local folder, upload nothing
 *
 * Needs in .env.local:
 *   SANITY_API_WRITE_TOKEN  an Editor token
 *   PDF_ENCRYPTION_KEY      32 random bytes, base64 (the same value must be set in Vercel)
 *     generate one with: node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
 */
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { basename, join, resolve } from "node:path";
import { createRequire } from "node:module";
import { createCanvas } from "@napi-rs/canvas";
import { createClient } from "@sanity/client";
import { createCipheriv, randomBytes } from "node:crypto";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

const require = createRequire(import.meta.url);

function args() {
  const out = {};
  const argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith("--")) {
      const key = argv[i].slice(2);
      const next = argv[i + 1];
      out[key] = next && !next.startsWith("--") ? argv[++i] : true;
    }
  }
  return out;
}

const opts = args();
if (!opts.file || (!opts.slug && !opts.out)) {
  console.error("Usage: npm run book:upload -- --file <book.pdf> --slug <book-slug> [--title <title>]");
  process.exit(1);
}
const slug = opts.slug || basename(opts.file, ".pdf").toLowerCase().replace(/[^a-z0-9]+/g, "-");
if (!/^[a-z0-9-]+$/.test(slug)) {
  console.error(`Invalid slug "${slug}" — use lowercase letters, numbers and dashes.`);
  process.exit(1);
}
const targetWidth = Number(opts.width) || 1200;
const dryRunDir = typeof opts.out === "string" ? resolve(opts.out) : null;

const pdfBuffer = await readFile(resolve(opts.file));
const pdfjsRoot = resolve(require.resolve("pdfjs-dist/package.json"), "..");

const doc = await getDocument({
  data: new Uint8Array(pdfBuffer),
  // In Node, pdf.js reads these with fs — plain paths with a trailing slash.
  standardFontDataUrl: join(pdfjsRoot, "standard_fonts") + "/",
  cMapUrl: join(pdfjsRoot, "cmaps") + "/",
  cMapPacked: true,
  isEvalSupported: false,
}).promise;

console.log(`📖 ${opts.file}: ${doc.numPages} pages`);

async function renderPage(n) {
  const page = await doc.getPage(n);
  const base = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: targetWidth / base.width });
  const canvas = createCanvas(Math.round(viewport.width), Math.round(viewport.height));
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, viewport, canvas }).promise;
  page.cleanup();
  return canvas.encode("webp", 82);
}

/** Run tasks with limited concurrency, preserving order. */
async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        results[i] = await fn(items[i], i);
      }
    }),
  );
  return results;
}

const pageNumbers = Array.from({ length: doc.numPages }, (_, i) => i + 1);

if (dryRunDir) {
  await mkdir(dryRunDir, { recursive: true });
  for (const n of pageNumbers) {
    const img = await renderPage(n);
    await writeFile(join(dryRunDir, `${slug}-p${String(n).padStart(3, "0")}.webp`), img);
    process.stdout.write(`\r  rendered ${n}/${doc.numPages}`);
  }
  console.log(`\n✅ Dry run complete — pages written to ${dryRunDir}`);
  process.exit(0);
}

const token = process.env.SANITY_API_WRITE_TOKEN;
if (!token) {
  console.error("Missing SANITY_API_WRITE_TOKEN in .env.local");
  process.exit(1);
}
const encKey = Buffer.from(process.env.PDF_ENCRYPTION_KEY || "", "base64");
if (encKey.length !== 32) {
  console.error(
    "Missing or invalid PDF_ENCRYPTION_KEY in .env.local (needs 32 random bytes, base64).\n" +
      "Generate one with:  node -e \"console.log(require('crypto').randomBytes(32).toString('base64'))\"\n" +
      "Add the same value to Vercel → Settings → Environment Variables.",
  );
  process.exit(1);
}
if (pdfBuffer.length > 4 * 1024 * 1024) {
  console.error("This PDF is over 4 MB; the site's download function can send up to about 4 MB. Compress it first.");
  process.exit(1);
}

/** AES-256-GCM. Layout: "JDPDF1" · IV(12) · tag(16) · ciphertext — see src/lib/server/pdf-crypto.ts */
function encryptPdf(buf) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", encKey, iv);
  const body = Buffer.concat([c.update(buf), c.final()]);
  return Buffer.concat([Buffer.from("JDPDF1"), iv, c.getAuthTag(), body]);
}

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "hgkib95v",
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-01-01",
  token,
  useCdn: false,
});

const downloadName = typeof opts["download-name"] === "string" ? opts["download-name"] : `${slug}.pdf`;

console.log("🔒 Encrypting and uploading PDF…");
const pdfAsset = await client.assets.upload("file", encryptPdf(pdfBuffer), {
  filename: `${slug}.bin`,
  contentType: "application/octet-stream",
});

console.log("🖼️  Rendering and uploading reader pages…");
let done = 0;
const pageAssets = await mapLimit(pageNumbers, 3, async (n) => {
  const img = await renderPage(n);
  const asset = await client.assets.upload("image", img, {
    filename: `${slug}-p${String(n).padStart(3, "0")}.webp`,
    contentType: "image/webp",
  });
  process.stdout.write(`\r  ${++done}/${doc.numPages}`);
  return asset;
});
console.log("");

await client.createOrReplace({
  _id: `library.bookFile-${slug}`, // the dot keeps this record private
  _type: "bookFile",
  title: typeof opts.title === "string" ? opts.title : slug,
  bookSlug: slug,
  downloadName,
  pageCount: doc.numPages,
  pdf: { _type: "file", asset: { _type: "reference", _ref: pdfAsset._id } },
  pages: pageAssets.map((a, i) => ({
    _type: "image",
    _key: `p${i + 1}`,
    asset: { _type: "reference", _ref: a._id },
  })),
});

console.log(`✅ Done — "${slug}" is ready to read online and download.`);
