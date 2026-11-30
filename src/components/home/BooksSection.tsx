"use client";

import { useMemo, useState } from "react";
import { BookCardItem } from "@/components/books/BookCardItem";
import type { BookCard } from "@/lib/types";
import { cn, fullName } from "@/lib/utils";

/** Books grid with an author filter, so Dcns. Lucy Dazema's books get equal billing. */
export function BooksGrid({ books }: { books: BookCard[] }) {
  const authors = useMemo(() => {
    const seen = new Map<string, string>();
    for (const b of books) if (b.author?.name) seen.set(b.author.name, fullName(b.author));
    return [...seen.entries()];
  }, [books]);

  const [active, setActive] = useState<string>("all");
  const visible = active === "all" ? books : books.filter((b) => b.author?.name === active);

  return (
    <>
      {authors.length > 1 && (
        <div role="tablist" aria-label="Filter by author" className="mb-10 flex flex-wrap justify-center gap-2">
          {[["all", "All books"] as const, ...authors].map(([key, label]) => (
            <button
              key={key}
              role="tab"
              aria-selected={active === key}
              onClick={() => setActive(key)}
              className={cn(
                "rounded-full px-5 py-2 font-heading text-sm transition-colors",
                active === key ? "bg-accent text-white" : "bg-paper text-brown hover:bg-accent-soft",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((book) => (
          <BookCardItem key={book._id} book={book} />
        ))}
      </div>
    </>
  );
}
