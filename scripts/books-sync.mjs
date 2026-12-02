#!/usr/bin/env node
/**
 * Brings the Studio up to date with content/starter.json:
 *  - Books: subtitle, year, page count, summary, "About the book", highlights and the cover image
 *  - Both authors: title (removed when empty), tagline, short bio, full bio and info grid
 *  - Site settings: stats, site title, SEO description, homepage hero text and location
 * Creates any book that doesn't exist yet (e.g. Biblical Catalysts for Successful Living).
 *
 *   npm run books:sync -- --dry   → prints the changes, writes nothing
 *   npm run books:sync            → applies them
 *   npm run books:sync -- --keep-covers → leaves covers already set in the Studio alone
 *
 * It only touches the fields listed above. Price/donation settings, featured flags,
 * related messages and anything else you edited in the Studio are left as they are.
 *
 * Needs SANITY_API_WRITE_TOKEN (Editor) in .env.local.
 */
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createClient } from "@sanity/client";

const dry = process.argv.includes("--dry");
const keepCovers = process.argv.includes("--keep-covers");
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

const blocks = (paragraphs = []) =>
  paragraphs.map((text, i) => ({
    _type: "block",
    _key: `b${i}`,
    style: "normal",
    markDefs: [],
    children: [{ _type: "span", _key: `s${i}`, text, marks: [] }],
  }));

async function uploadCover(path, title) {
  if (dry) return { _type: "image", alt: `Cover of ${title}`, asset: { _type: "reference", _ref: `(upload ${path})` } };
  const file = await readFile(resolve(root, path));
  const asset = await client.assets.upload("image", file, { filename: path.split("/").pop() });
  return { _type: "image", alt: `Cover of ${title}`, asset: { _type: "reference", _ref: asset._id } };
}

const log = [];

for (const b of starter.books) {
  const id = `book-${b.slug}`;
  // Find the book by slug first (it may have been created in the Studio with another id).
  const existing = dry && !token
    ? null
    : await client.fetch(`*[_type == "book" && slug.current == $slug][0]{_id, "hasCover": defined(cover.asset)}`, { slug: b.slug });

  const fields = {
    subtitle: b.subtitle,
    yearPublished: b.yearPublished,
    pageCount: b.pageCount,
    summary: b.summary,
    description: blocks(b.description),
    highlights: b.highlights,
  };
  for (const k of Object.keys(fields)) if (fields[k] === undefined) delete fields[k];
  if (b.cover && !(keepCovers && existing?.hasCover)) fields.cover = await uploadCover(b.cover, b.title);

  if (existing) {
    log.push(`update ${existing._id}: ${Object.keys(fields).join(", ")}`);
    if (!dry) await client.patch(existing._id).set(fields).commit();
  } else {
    const doc = {
      _id: id,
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
      ...fields,
    };
    log.push(`create ${id}`);
    if (dry) console.log(JSON.stringify(doc, null, 2));
    else await client.createIfNotExists(doc);
  }
}

// Author bios (tagline, short bio, full bio, info grid) for both authors
for (const au of starter.authors) {
  const ref = dry && !token ? null : await client.fetch(`*[_type == "author" && slug.current == $slug][0]._id`, { slug: au.slug });
  if (!ref) {
    log.push(dry && !token ? `update author ${au.slug} (checked against the Studio when run with a token)` : `skip author ${au.slug} (not in the Studio yet; run npm run seed first)`);
    continue;
  }
  const fields = {
    tagline: au.tagline,
    shortBio: au.shortBio,
    bio: blocks(au.bio),
    infoGrid: (au.infoGrid ?? []).map((x, i) => ({ _key: `f${i}`, _type: "fact", ...x })),
  };
  log.push(`update ${ref}: tagline, shortBio, bio, infoGrid${au.honorific ? ", honorific" : ", remove honorific"}`);
  if (!dry) {
    const patch = client.patch(ref).set(au.honorific ? { ...fields, honorific: au.honorific } : fields);
    await (au.honorific ? patch : patch.unset(["honorific"])).commit();
  }
}

// Site stats (e.g. "Years in ministry")
{
  const st = starter.settings;
  const stats = st.stats.map((x, i) => ({ _key: `st${i}`, _type: "stat", ...x }));
  const settings = {
    stats,
    siteTitle: st.siteTitle,
    seoDescription: st.seoDescription,
    heroEyebrow: st.heroEyebrow,
    heroText: st.heroText,
    location: st.location,
  };
  log.push("update siteSettings: stats, site title, SEO description, hero text, location");
  if (!dry) {
    try {
      await client.patch("siteSettings").set(settings).commit();
    } catch {
      log.push("  (siteSettings not found; run npm run seed first)");
    }
  }
}

console.log((dry ? "Would " : "Done: ") + "\n  " + log.join("\n  "));
