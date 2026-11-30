"use client";

import { AnimatePresence, motion } from "motion/react";
import { ChevronRight } from "lucide-react";
import { useState } from "react";
import type { Faq as FaqType } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Two-column FAQ with the hand-drawn arrow (reference A). */
export function Faq({ faqs }: { faqs: FaqType[] }) {
  const [open, setOpen] = useState<string | null>(faqs[0]?._id ?? null);

  return (
    <section id="faq" className="scroll-mt-24 bg-cream-light py-20 md:py-28">
      <div className="container-page grid gap-12 md:grid-cols-[0.8fr_1.2fr]">
        <div>
          <h2 className="text-3xl md:text-[2.6rem]">Have a question? Check out the F.A.Q.</h2>
          <p className="mt-4 text-muted">How reading online, donations and downloads work.</p>
          <svg aria-hidden viewBox="0 0 200 200" className="mt-8 hidden h-44 w-44 text-accent md:block" fill="none">
            <path
              d="M20 10C-5 60 20 110 70 95s40-60 5-55-35 70 10 100 90 20 105 15"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path d="M175 140l17 14-21 8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <ul className="flex flex-col gap-4">
          {faqs.map((f) => {
            const isOpen = open === f._id;
            return (
              <li key={f._id} className="rounded-card bg-paper shadow-card">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : f._id)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <span className={cn("font-heading font-semibold", isOpen ? "text-accent" : "text-ink")}>{f.question}</span>
                  <ChevronRight
                    size={18}
                    className={cn("shrink-0 transition-transform", isOpen ? "rotate-90 text-accent" : "text-brown-light")}
                    aria-hidden
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <p className="px-6 pb-6 text-[0.95rem]">{f.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
