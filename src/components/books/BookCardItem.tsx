import { BookOpen, CalendarDays } from "lucide-react";
import Link from "next/link";
import { BookMockup } from "@/components/books/BookMockup";
import { ButtonLink } from "@/components/ui/Button";
import type { BookCard } from "@/lib/types";
import { fullName } from "@/lib/utils";

/** Book card (reference A) — ratings removed; donation-based actions. */
export function BookCardItem({ book }: { book: BookCard }) {
  const topic = book.topics?.[0];
  return (
    <article className="group relative flex h-full flex-col rounded-card bg-paper p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-float">
      {topic && (
        <span className="absolute top-4 right-4 z-10 rounded-full bg-accent px-3 py-1 font-heading text-xs font-medium text-white">
          {topic}
        </span>
      )}
      <Link href={`/books/${book.slug}`} aria-label={book.title} className="block py-4">
        <BookMockup cover={book.cover} coverSrc={book.coverSrc} title={book.title} author={fullName(book.author)} className="max-w-[11rem]" sizes="200px" />
      </Link>

      <h3 className="mt-6 text-xl">
        <Link href={`/books/${book.slug}`} className="hover:text-accent">
          {book.title}
        </Link>
      </h3>
      <p className="mt-1 font-heading text-sm text-brown-light">By {fullName(book.author)}</p>

      <div className="mt-3 flex gap-5 text-sm text-muted">
        {book.yearPublished && (
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays size={15} className="text-accent" aria-hidden /> {book.yearPublished}
          </span>
        )}
        {book.pageCount && (
          <span className="inline-flex items-center gap-1.5">
            <BookOpen size={15} className="text-accent" aria-hidden /> {book.pageCount} pages
          </span>
        )}
      </div>

      {book.summary && <p className="mt-3 flex-1 text-[0.95rem]">{book.summary}</p>}

      <div className="mt-6 flex flex-wrap gap-3">
        <ButtonLink href={`/read/${book.slug}`} variant="outline" className="px-5 py-2.5 text-sm">
          Read online
        </ButtonLink>
        <ButtonLink href={`/books/${book.slug}#donate`} className="px-5 py-2.5 text-sm">
          {book.isFree ? "Free download" : "Donate & download"}
        </ButtonLink>
      </div>
    </article>
  );
}
