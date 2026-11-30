import {
  placeholderAuthors,
  placeholderBooks,
  placeholderFaqs,
  placeholderSettings,
  starterBookContent,
  starterCover,
} from "@/lib/placeholders";
import type { Author, BookCard, BookDetail, Faq, Message, SiteSettings } from "@/lib/types";
import { fetchPublished } from "@/sanity/live";
import {
  AUTHORS_QUERY,
  BOOK_QUERY,
  BOOKS_QUERY,
  FAQS_QUERY,
  FEATURED_MESSAGES_QUERY,
  SITE_SETTINGS_QUERY,
} from "@/sanity/queries";

/** Site settings merged over placeholders, so empty Studio fields never break the layout. */
export async function getSettings(): Promise<NonNullable<SiteSettings>> {
  const s = await fetchPublished<SiteSettings>(SITE_SETTINGS_QUERY, null);
  if (!s) return placeholderSettings;
  const merged = { ...placeholderSettings };
  for (const [k, v] of Object.entries(s)) {
    if (v !== null && v !== undefined && !(Array.isArray(v) && v.length === 0)) {
      (merged as Record<string, unknown>)[k] = v;
    }
  }
  return merged;
}

export async function getBooks(): Promise<BookCard[]> {
  const books = await fetchPublished<BookCard[]>(BOOKS_QUERY, []);
  if (!books.length) return placeholderBooks;
  // Until a cover is uploaded in the Studio, show the local one.
  return books.map((b) => (b.cover?.asset ? b : { ...b, coverSrc: starterCover(b.slug) }));
}

export async function getAuthors(): Promise<{ pastor?: Author; wife?: Author }> {
  const list = await fetchPublished<Author[]>(AUTHORS_QUERY, []);
  const authors = list.length ? list : placeholderAuthors;
  return {
    pastor: authors.find((a) => a.role === "primary"),
    wife: authors.find((a) => a.role === "featured"),
  };
}

export async function getFeaturedMessages(): Promise<Message[]> {
  return fetchPublished<Message[]>(FEATURED_MESSAGES_QUERY, []);
}

export async function getFaqs(): Promise<Faq[]> {
  const faqs = await fetchPublished<Faq[]>(FAQS_QUERY, []);
  return faqs.length ? faqs : placeholderFaqs;
}

export const DONATION_DEFAULTS = { minimum: 500 };

/** Full book details; falls back to the matching placeholder while the Studio is empty. */
export async function getBook(slug: string): Promise<BookDetail | null> {
  const book = await fetchPublished<BookDetail | null>(BOOK_QUERY, null, { slug });
  if (book) return book.cover?.asset ? book : { ...book, coverSrc: starterCover(slug) };
  const ph = placeholderBooks.find((b) => b.slug === slug);
  if (!ph) return null;
  const content = starterBookContent(slug);
  return {
    ...ph,
    language: "English",
    description: content?.description,
    highlights: content?.highlights,
    authorFull: placeholderAuthors.find((a) => a.name === ph.author?.name) ?? null,
  };
}
