#!/usr/bin/env node
/**
 * Creates the starter content in Sanity from content/starter.json:
 * site settings, both authors (with bios and portraits), the books and the FAQs.
 *
 *   npm run seed            → creates anything missing; never overwrites your edits
 *   npm run seed -- --force → replaces the starter entries with the JSON versions
 *   npm run seed -- --dry   → prints what would be created, writes nothing
 *
 * Needs SANITY_API_WRITE_TOKEN (Editor) in .env.local.
 */
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createClient } from "@sanity/client";

const force = process.argv.includes("--force");
const dry = process.argv.includes("--dry");
const token = process.env.SANITY_API_WRITE_TOKEN;
if (!token && !dry) {
  console.error("Missing SANITY_API_WRITE_TOKEN in .env.local");
  process.exit(1);
}

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "hgkib95v",
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-01-01",
  token,
  useCdn: false,
});

const root = resolve(import.meta.dirname, "..");
const starter = JSON.parse(await readFile(resolve(root, "content/starter.json"), "utf8"));

const key = (prefix, i) => `${prefix}${i}`;
const withKeys = (items, prefix) => (items ?? []).map((item, i) => ({ _key: key(prefix, i), ...item }));
const blocks = (paragraphs) =>
  paragraphs.map((text, i) => ({
    _type: "block",
    _key: key("b", i),
    style: "normal",
    markDefs: [],
    children: [{ _type: "span", _key: key("s", i), text, marks: [] }],
  }));

const created = [];
const skipped = [];

async function put(doc) {
  if (dry) {
    console.log(JSON.stringify(doc, null, 2));
    created.push(doc._id);
    return;
  }
  if (force) {
    await client.createOrReplace(doc);
    created.push(doc._id);
    return;
  }
  const exists = await client.fetch(`defined(*[_id == $id][0]._id)`, { id: doc._id });
  if (exists) {
    skipped.push(doc._id);
    return;
  }
  await client.create(doc);
  created.push(doc._id);
}

async function uploadPortrait(path) {
  if (dry) return { _type: "image", asset: { _type: "reference", _ref: `(upload ${path})` } };
  const file = await readFile(resolve(root, path));
  const asset = await client.assets.upload("image", file, { filename: path.split("/").pop() });
  return { _type: "image", asset: { _type: "reference", _ref: asset._id } };
}

// ── Site settings ───────────────────────────────────────────────
const s = starter.settings;
await put({
  _id: "siteSettings",
  _type: "siteSettings",
  siteTitle: s.siteTitle,
  seoDescription: s.seoDescription,
  heroEyebrow: s.heroEyebrow,
  heroHeading: s.heroHeading,
  heroText: s.heroText,
  stats: withKeys(s.stats.map((x) => ({ _type: "stat", ...x })), "st"),
  specialPoints: withKeys(s.specialPoints.map((x) => ({ _type: "featurePoint", ...x })), "sp"),
  whatsappNumber: s.whatsappNumber,
  location: s.location,
  socials: withKeys(s.socials.map((x) => ({ _type: "socialLink", ...x })), "so"),
});

// ── Authors ─────────────────────────────────────────────────────
for (const a of starter.authors) {
  const id = `author-${a.slug}`;
  const exists = !force && !dry && (await client.fetch(`defined(*[_id == $id][0]._id)`, { id }));
  if (exists) {
    skipped.push(id);
    continue;
  }
  console.log(`  uploading portrait for ${a.name}…`);
  await put({
    _id: id,
    _type: "author",
    name: a.name,
    honorific: a.honorific,
    slug: { _type: "slug", current: a.slug },
    role: a.role,
    tagline: a.tagline,
    portrait: a.portrait ? await uploadPortrait(a.portrait) : undefined,
    shortBio: a.shortBio,
    bio: blocks(a.bio),
    infoGrid: withKeys(a.infoGrid.map((x) => ({ _type: "fact", ...x })), "f"),
    socials: withKeys(a.socials.map((x) => ({ _type: "socialLink", ...x })), "so"),
  });
}

// ── Books ───────────────────────────────────────────────────────
for (const b of starter.books) {
  await put({
    _id: `book-${b.slug}`,
    _type: "book",
    title: b.title,
    slug: { _type: "slug", current: b.slug },
    author: { _type: "reference", _ref: `author-${b.author}` },
    topics: [b.topic],
    language: "English",
    featured: Boolean(b.featured),
    order: b.order,
    isFree: false,
    minimumDonation: 500,
  });
}

// ── FAQs ────────────────────────────────────────────────────────
for (const [i, f] of starter.faqs.entries()) {
  await put({ _id: `faq-${i + 1}`, _type: "faq", question: f.question, answer: f.answer, order: i + 1 });
}

console.log(`\n✅ Created/updated: ${created.length ? created.join(", ") : "nothing"}`);
if (skipped.length) console.log(`↷ Already existed (left as is): ${skipped.join(", ")}`);
console.log("\nNext: open /studio → Books and add each cover, summary and highlights.");
