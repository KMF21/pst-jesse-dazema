"use client";

import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { SocialIcons } from "@/components/ui/SocialIcons";
import type { SocialLink } from "@/lib/types";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/#about", label: "About" },
  { href: "/#books", label: "Books" },
  { href: "/#messages", label: "Messages" },
  { href: "/#faq", label: "FAQ" },
  { href: "/#contact", label: "Contact" },
];

/** Floating pill navbar with social icons (reference B). */
export function Navbar({ brand, socials }: { brand: string; socials?: SocialLink[] }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:pt-5">
      <nav
        aria-label="Main"
        className={cn(
          "container-page flex h-16 items-center justify-between rounded-full bg-paper/90 backdrop-blur transition-shadow duration-300",
          scrolled ? "shadow-float" : "shadow-card",
        )}
      >
        <Link href="/" className="font-heading text-lg font-semibold text-brown md:text-xl">
          {brand}
        </Link>

        <ul className="hidden items-center gap-8 lg:flex">
          {NAV.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="font-heading text-[0.95rem] text-ink transition-colors hover:text-accent">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-4">
          <SocialIcons links={socials} className="hidden md:flex" size={16} />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="grid size-10 place-items-center rounded-full text-brown hover:bg-accent-soft lg:hidden"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="container-page mt-2 rounded-3xl bg-paper p-6 shadow-float lg:hidden"
          >
            <ul className="flex flex-col gap-1">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-xl px-3 py-3 font-heading text-lg text-ink hover:bg-cream"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <SocialIcons links={socials} className="mt-4 px-3" />
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
