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

type StarterBook = (typeof starter.books)[number] & {
  subtitle?: string;
  yearPublished?: number;
  pageCount?: number;
  cover?: string;
  summary?: string;
  description?: string[];
  highlights?: string[];
};

const starterBooks = starter.books as StarterBook[];

/** public/images/x.jpg → /images/x.jpg */
const publicPath = (p?: string) => (p ? "/" + p.replace(/^public\//, "") : undefined);

export const placeholderBooks: BookCard[] = starterBooks.map((b) => {
  const a = authorBySlug(b.author);
  return {
    _id: `ph-book-${b.slug}`,
    title: b.title,
    subtitle: b.subtitle,
    slug: b.slug,
    summary: b.summary ?? "Book summary coming soon.",
    topics: [b.topic],
    yearPublished: b.yearPublished,
    pageCount: b.pageCount,
    featured: Boolean(b.featured),
    coverSrc: publicPath(b.cover),
    author: { name: a.name, honorific: a.honorific, role: a.role },
  };
});

/** Starter copy for a book page (description + highlights), by slug. */
export function starterBookContent(slug: string) {
  const b = starterBooks.find((x) => x.slug === slug);
  return b ? { description: toBlocks(b.description ?? []), highlights: b.highlights ?? [] } : null;
}

/** Local cover for a book, by slug. */
export const starterCover = (slug: string) => publicPath(starterBooks.find((x) => x.slug === slug)?.cover);

export const placeholderFaqs: Faq[] = starter.faqs.map((f, i) => ({ _id: `faq-${i + 1}`, ...f }));
