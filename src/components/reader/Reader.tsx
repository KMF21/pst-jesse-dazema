"use client";

import { ArrowLeft, Download, Minus, Plus } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Props = {
  slug: string;
  title: string;
  author: string;
  pageCount: number;
  ratios: number[];
  isFree?: boolean;
};

const WIDTHS = [520, 680, 840, 1000];
const storageKey = (slug: string) => `reader:${slug}:page`;

function safeGet(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function safeSet(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage unavailable — reading still works */
  }
}

/**
 * Continuous-scroll reader. Pages are images streamed through /api/pages,
 * lazy-loaded as they approach the viewport. Remembers the last page read.
 */
export function Reader({ slug, title, author, pageCount, ratios, isFree }: Props) {
  const [current, setCurrent] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [resumeFrom, setResumeFrom] = useState<number | null>(null);
  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);

  const goTo = useCallback((page: number, smooth = true) => {
    pageRefs.current[page - 1]?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
  }, []);

  // Offer to resume where the reader stopped.
  useEffect(() => {
    // Deferred so the prompt appears after hydration (localStorage is browser-only).
    const id = window.setTimeout(() => {
      const saved = Number(safeGet(storageKey(slug)));
      if (saved > 1 && saved <= pageCount) setResumeFrom(saved);
    }, 0);
    return () => window.clearTimeout(id);
  }, [slug, pageCount]);

  // Track the page in view.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) {
          const n = Number((visible.target as HTMLElement).dataset.page);
          setCurrent(n);
          if (n > 1) safeSet(storageKey(slug), String(n));
        }
      },
      { threshold: [0.25, 0.5, 0.75] },
    );
    pageRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [slug, pageCount]);

  const width = WIDTHS[zoom];

  return (
    <div className="min-h-dvh bg-[#ede4dc]">
      <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-3 md:px-5">
          <Link href={`/books/${slug}`} aria-label="Back to book" className="grid size-10 place-items-center rounded-full text-brown hover:bg-cream">
            <ArrowLeft size={20} />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate font-heading text-sm font-semibold text-brown md:text-base">{title}</p>
            <p className="truncate text-xs text-muted">{author}</p>
          </div>
          <p className="hidden font-heading text-sm text-muted sm:block" aria-live="polite">
            Page {current} of {pageCount}
          </p>
          <div className="hidden items-center gap-1 md:flex">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0, z - 1))}
              disabled={zoom === 0}
              aria-label="Zoom out"
              className="grid size-9 place-items-center rounded-full text-brown hover:bg-cream disabled:opacity-40"
            >
              <Minus size={18} />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(WIDTHS.length - 1, z + 1))}
              disabled={zoom === WIDTHS.length - 1}
              aria-label="Zoom in"
              className="grid size-9 place-items-center rounded-full text-brown hover:bg-cream disabled:opacity-40"
            >
              <Plus size={18} />
            </button>
          </div>
          <Link
            href={`/books/${slug}#donate`}
            className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 font-heading text-sm text-white hover:bg-accent-dark"
          >
            <Download size={16} aria-hidden />
            <span className="hidden sm:inline">{isFree ? "Download" : "Donate & download"}</span>
          </Link>
        </div>
        <div className="h-0.5 bg-line">
          <div className="h-full bg-accent transition-[width] duration-300" style={{ width: `${(current / pageCount) * 100}%` }} />
        </div>
      </header>

      {resumeFrom && (
        <div className="sticky top-16 z-20 mx-auto mt-3 flex w-fit items-center gap-3 rounded-full bg-ink px-5 py-2 text-sm text-white shadow-float">
          Continue from page {resumeFrom}?
          <button
            type="button"
            className="font-semibold text-accent"
            onClick={() => {
              goTo(resumeFrom, false);
              setResumeFrom(null);
            }}
          >
            Yes
          </button>
          <button type="button" className="text-white/70" onClick={() => setResumeFrom(null)}>
            No
          </button>
        </div>
      )}

      <main className="mx-auto flex flex-col items-center gap-4 px-2 py-6 md:gap-6 md:py-10" style={{ maxWidth: width + 16 }}>
        {Array.from({ length: pageCount }, (_, i) => {
          const n = i + 1;
          return (
            <div
              key={n}
              ref={(el) => {
                pageRefs.current[i] = el;
              }}
              data-page={n}
              className="relative w-full scroll-mt-20 overflow-hidden bg-white shadow-card select-none"
              style={{ aspectRatio: `1 / ${ratios[i] ?? 1.414}` }}
              onContextMenu={(e) => e.preventDefault()}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- streamed page images, already optimised */}
              <img
                src={`/api/pages/${slug}/${n}`}
                alt={`Page ${n} of ${title}`}
                loading={n <= 2 ? "eager" : "lazy"}
                decoding="async"
                draggable={false}
                className={cn("pointer-events-none absolute inset-0 h-full w-full object-contain")}
              />
            </div>
          );
        })}

        <div className="my-10 w-full rounded-card bg-paper p-8 text-center shadow-card">
          <p className="font-heading text-xl text-brown">You&apos;ve reached the end of {title}.</p>
          <p className="mt-2 text-muted">
            {isFree ? "Keep a copy to read offline." : "If this book blessed you, consider a donation and keep the PDF to read offline."}
          </p>
          <Link
            href={`/books/${slug}#donate`}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-heading text-white hover:bg-accent-dark"
          >
            <Download size={18} aria-hidden /> {isFree ? "Download PDF" : "Donate & download"}
          </Link>
        </div>
      </main>
    </div>
  );
}
