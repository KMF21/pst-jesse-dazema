/**
 * Fallback content shown until the Studio has published content.
 * Source of truth: content/starter.json (also used by `npm run seed`).
 */
import starter from "../../content/starter.json";
import type { Author, BookCard, Faq, SiteSettings } from "./types";

/** Plain paragraphs → Portable Text blocks. */
export function toBlocks(paragraphs: string[]) {
  return paragraphs.map((text, i) => ({
    _type: "block",
    _key: `b${i}`,
    style: "normal",
    markDefs: [],
    children: [{ _type: "span", _key: `s${i}`, text, marks: [] }],
  }));
}

export const placeholderSettings: NonNullable<SiteSettings> = { ...starter.settings };

export const placeholderAuthors: Author[] = starter.authors.map((a) => ({
  _id: `ph-${a.slug}`,
  name: a.name,
  honorific: a.honorific,
  role: a.role as Author["role"],
  slug: a.slug,
  tagline: a.tagline,
  shortBio: a.shortBio,
  bio: toBlocks(a.bio),
  portraitSrc: "/" + a.portrait.replace(/^public\//, ""),
  infoGrid: a.infoGrid,
  socials: a.socials,
}));

const authorBySlug = (slug: string) => placeholderAuthors.find((a) => a.slug === slug)!;

export const placeholderBooks: BookCard[] = [
  ...starter.books.map((b) => {
    const a = authorBySlug(b.author);
    return {
      _id: `ph-book-${b.slug}`,
      title: b.title,
      slug: b.slug,
      summary: "Book summary coming soon.",
      topics: [b.topic],
      featured: Boolean(b.featured),
      author: { name: a.name, honorific: a.honorific, role: a.role },
    };
  }),
  {
    _id: "ph-book-lucy",
    title: "Book Title Coming Soon",
    slug: "book-title-coming-soon",
    summary: "Book summary coming soon.",
    topics: ["Faith"],
    author: (() => {
      const a = authorBySlug("lucy-jesse-dazema");
      return { name: a.name, honorific: a.honorific, role: a.role };
    })(),
  },
];

export const placeholderFaqs: Faq[] = starter.faqs.map((f, i) => ({ _id: `faq-${i + 1}`, ...f }));
