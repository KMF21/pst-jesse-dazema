import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type Variant = "solid" | "outline";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 font-heading text-[0.95rem] font-medium transition-all duration-200 active:scale-[0.98]";
const variants: Record<Variant, string> = {
  solid: "bg-accent text-white shadow-[0_8px_20px_-8px_rgb(242_138_28/0.6)] hover:bg-accent-dark",
  outline: "border border-accent text-accent bg-transparent hover:bg-accent-soft",
};

export function buttonClass(variant: Variant = "solid", className?: string) {
  return cn(base, variants[variant], className);
}

export function ButtonLink({
  variant = "solid",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={buttonClass(variant, className)} {...props} />;
}
