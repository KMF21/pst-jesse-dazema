import { cn } from "@/lib/utils";

type Props = {
  eyebrow?: string;
  title: string;
  intro?: string;
  align?: "center" | "left";
  className?: string;
};

/** Section heading with the hand-drawn squiggle underline (reference B). */
export function SectionTitle({ eyebrow, title, intro, align = "center", className }: Props) {
  const centered = align === "center";
  return (
    <div className={cn("mb-12 max-w-2xl", centered && "mx-auto text-center", className)}>
      {eyebrow && (
        <p className="mb-2 font-heading text-sm font-semibold tracking-[0.18em] text-accent uppercase">{eyebrow}</p>
      )}
      <h2 className="text-3xl md:text-4xl">{title}</h2>
      <svg
        aria-hidden
        viewBox="0 0 200 12"
        className={cn("mt-3 h-3 w-40 text-accent/70", centered && "mx-auto")}
        fill="none"
      >
        <path
          d="M2 8c20-6 36-6 54 0s34 6 52 0 36-6 54 0 26 4 36 0"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
      {intro && <p className="mt-4 text-muted">{intro}</p>}
    </div>
  );
}
