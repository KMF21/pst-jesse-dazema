import { PortableText } from "next-sanity";
import Image from "next/image";
import { UserRound } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { SocialIcons } from "@/components/ui/SocialIcons";
import type { Author } from "@/lib/types";
import { cn, fullName } from "@/lib/utils";
import { urlFor } from "@/sanity/image";

function Portrait({ author, className }: { author: Author; className?: string }) {
  const src = author.portrait?.asset
    ? urlFor(author.portrait).width(900).height(1050).fit("crop").url()
    : (author.portraitSrc ?? null);
  const signature = author.signature?.asset ? urlFor(author.signature).width(400).url() : null;

  return (
    <div className={cn("relative", className)}>
      <div className="relative aspect-[6/7] overflow-hidden rounded-card bg-cream shadow-card">
        {src ? (
          <Image
            src={src}
            alt={author.portrait?.alt || fullName(author)}
            fill
            sizes="(min-width: 768px) 40vw, 90vw"
            className="object-cover"
          />
        ) : (
          <div className="grid h-full place-items-center text-brown-light/50">
            <UserRound size={96} strokeWidth={1} aria-hidden />
            <span className="sr-only">Portrait coming soon</span>
          </div>
        )}
      </div>
      {/* signature card (reference A) */}
      <div className="absolute right-4 -bottom-5 rotate-[-3deg] rounded-xl bg-paper px-5 py-3 shadow-float">
        {signature ? (
          <Image src={signature} alt={`${fullName(author)} signature`} width={160} height={50} className="h-10 w-auto" />
        ) : (
          <span className="font-heading text-lg whitespace-nowrap text-brown italic">{fullName(author)}</span>
        )}
      </div>
    </div>
  );
}

/** Full bio when entered in the Studio, otherwise the short bio. */
function Bio({ author, className }: { author: Author; className?: string }) {
  if (author.bio?.length) {
    return (
      <div className={cn("space-y-4", className)}>
        <PortableText value={author.bio as never} />
      </div>
    );
  }
  return author.shortBio ? <p className={className}>{author.shortBio}</p> : null;
}

export function About({ pastor, wife }: { pastor?: Author; wife?: Author }) {
  return (
    <section id="about" className="scroll-mt-24 bg-cream py-20 md:py-28">
      <div className="container-page">
        <SectionTitle eyebrow="About the authors" title="Meet the Dazemas" />

        {pastor && (
          <div className="grid items-center gap-12 md:grid-cols-[0.9fr_1.1fr]">
            <Reveal>
              <Portrait author={pastor} />
            </Reveal>
            <Reveal delay={0.1}>
              <p className="font-heading text-sm font-semibold tracking-[0.18em] text-accent uppercase">About the author</p>
              <h3 className="mt-2 text-3xl md:text-4xl">{fullName(pastor)}</h3>
              {pastor.tagline && <p className="mt-2 font-heading text-lg text-brown-light italic">{pastor.tagline}</p>}
              <Bio author={pastor} className="mt-5" />

              {!!pastor.infoGrid?.length && (
                <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 rounded-card bg-paper p-6 shadow-card">
                  {pastor.infoGrid.map((f) => (
                    <div key={f.label}>
                      <dt className="text-sm text-muted">{f.label}</dt>
                      <dd className="font-heading font-semibold text-ink">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <SocialIcons links={pastor.socials} className="mt-6" />
            </Reveal>
          </div>
        )}

        {wife && (
          <Reveal className="mt-24">
            <div className="grid items-center gap-10 rounded-[1.5rem] bg-paper p-6 shadow-card md:grid-cols-[1.4fr_0.6fr] md:p-10">
              <div className="md:order-1">
                <p className="font-heading text-sm font-semibold tracking-[0.18em] text-accent uppercase">Also an author</p>
                <h3 className="mt-2 text-2xl md:text-3xl">{fullName(wife)}</h3>
                {wife.tagline && <p className="mt-1 font-heading text-brown-light italic">{wife.tagline}</p>}
                <Bio author={wife} className="mt-4" />
                <SocialIcons links={wife.socials} className="mt-5" />
              </div>
              <Portrait author={wife} className="mx-auto w-full max-w-[16rem] md:order-2" />
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
