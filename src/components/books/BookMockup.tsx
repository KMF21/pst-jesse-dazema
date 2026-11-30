import Image from "next/image";
import type { SanityImage } from "@/lib/types";
import { cn } from "@/lib/utils";
import { urlFor } from "@/sanity/image";

type Props = {
  cover?: SanityImage;
  /** Local fallback image path, e.g. /images/covers/x.jpg */
  coverSrc?: string;
  title: string;
  author?: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
};

/**
 * CSS book mockup (A5 proportions): cover with a spine shade, page edge and soft floor shadow.
 * Falls back to a typographic cover until the real cover is uploaded.
 */
export function BookMockup({ cover, coverSrc, title, author, className, priority, sizes = "(min-width: 768px) 320px, 60vw" }: Props) {
  const src = cover?.asset ? urlFor(cover).width(800).url() : (coverSrc ?? null);

  return (
    <div className={cn("relative mx-auto aspect-[1600/2316] w-full max-w-[18rem] [perspective:1200px]", className)}>
      <div className="relative h-full w-full transition-transform duration-500 [transform:rotateY(-14deg)] [transform-style:preserve-3d] hover:[transform:rotateY(-6deg)]">
        {/* page edge */}
        <div className="absolute inset-y-[1.5%] right-[-10px] w-[12px] rounded-r-sm bg-[repeating-linear-gradient(90deg,#fff_0_1px,#e9e2da_1px_2px)] [transform:translateZ(-6px)]" />
        {/* cover */}
        <div className="absolute inset-0 overflow-hidden rounded-r-md rounded-l-sm shadow-[0_30px_40px_-20px_rgb(60_40_20/0.45)]">
          {src ? (
            <Image
              src={src}
              alt={cover?.alt || `Cover of ${title}`}
              fill
              sizes={sizes}
              priority={priority}
              placeholder={cover?.asset?.metadata?.lqip ? "blur" : "empty"}
              blurDataURL={cover?.asset?.metadata?.lqip}
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-brown to-[#3b2d20] p-6 text-cream">
              <span className="font-heading text-[0.65rem] tracking-[0.25em] uppercase opacity-70">Cover coming soon</span>
              <span className="font-heading text-2xl leading-tight">{title}</span>
              {author && <span className="font-heading text-sm opacity-80">{author}</span>}
            </div>
          )}
          {/* spine shade */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-[7%] bg-gradient-to-r from-black/35 via-black/10 to-transparent" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-transparent to-white/10" />
        </div>
      </div>
    </div>
  );
}
