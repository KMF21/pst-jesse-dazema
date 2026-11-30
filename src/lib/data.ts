import { placeholderAuthors, placeholderBooks, placeholderFaqs, placeholderSettings } from "@/lib/placeholders";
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
  return books.length ? books : placeholderBooks;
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

export const DONATION_DEFAULTS = { minimum: 500, suggested: 2000, quick: [1000, 2000, 5000] };

/** Full book details; falls back to the matching placeholder while the Studio is empty. */
export async function getBook(slug: string): Promise<BookDetail | null> {
  const book = await fetchPublished<BookDetail | null>(BOOK_QUERY, null, { slug });
  if (book) return book;
  const ph = placeholderBooks.find((b) => b.slug === slug);
  if (!ph) return null;
  return {
    ...ph,
    language: "English",
    highlights: ["Placeholder highlight one", "Placeholder highlight two", "Placeholder highlight three"],
    authorFull: placeholderAuthors.find((a) => a.name === ph.author?.name) ?? null,
  };
}
