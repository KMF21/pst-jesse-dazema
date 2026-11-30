#!/usr/bin/env node
/**
 * Upload a book PDF to the PRIVATE Sanity dataset and generate reader page images.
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
 * Needs SANITY_API_WRITE_TOKEN in .env.local (an Editor token).
 */
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { basename, join, resolve } from "node:path";
import { createRequire } from "node:module";
import { createCanvas } from "@napi-rs/canvas";
import { createClient } from "@sanity/client";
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

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "hgkib95v",
  dataset: process.env.NEXT_PUBLIC_SANITY_PRIVATE_DATASET || "library",
  apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-01-01",
  token,
  useCdn: false,
});

const downloadName = typeof opts["download-name"] === "string" ? opts["download-name"] : `${slug}.pdf`;

console.log("⬆️  Uploading PDF…");
const pdfAsset = await client.assets.upload("file", pdfBuffer, {
  filename: downloadName,
  contentType: "application/pdf",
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
  _id: `bookFile-${slug}`,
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
