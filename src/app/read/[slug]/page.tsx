import { BookOpen } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Reader } from "@/components/reader/Reader";
import { getBook, getBooks } from "@/lib/data";
import { readerMeta } from "@/lib/server/reader";
import { fullName } from "@/lib/utils";

export async function generateStaticParams() {
  const books = await getBooks();
  return books.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: PageProps<"/read/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const book = await getBook(slug);
  return book ? { title: `Read ${book.title}`, robots: { index: false } } : {};
}

export default async function ReadPage({ params }: PageProps<"/read/[slug]">) {
  const { slug } = await params;
  const book = await getBook(slug);
  if (!book) notFound();

  const meta = await readerMeta(slug);

  if (!meta) {
    return (
      <main className="grid min-h-dvh place-items-center bg-cream px-5">
        <div className="max-w-md rounded-card bg-paper p-10 text-center shadow-card">
          <BookOpen className="mx-auto text-accent" size={40} aria-hidden />
          <h1 className="mt-4 text-2xl">{book.title}</h1>
          <p className="mt-3 text-muted">This book will be available to read online very soon.</p>
          <Link href={`/books/${slug}`} className="mt-6 inline-block font-heading text-accent hover:underline">
            ← Back to the book
          </Link>
        </div>
      </main>
    );
  }

  return (
    <Reader
      slug={slug}
      title={book.title}
      author={fullName(book.author)}
      pageCount={meta.pageCount}
      ratios={meta.ratios}
      isFree={book.isFree}
    />
  );
}
