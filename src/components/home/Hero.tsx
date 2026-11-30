import { BookMockup } from "@/components/books/BookMockup";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import type { BookCard, SiteSettings } from "@/lib/types";
import { fullName } from "@/lib/utils";

export function Hero({ settings, featured }: { settings: NonNullable<SiteSettings>; featured?: BookCard }) {
  return (
    <section className="relative overflow-hidden bg-cream-light pt-32 pb-16 md:pt-40 md:pb-24">
      {/* soft blob (reference B) */}
      <div aria-hidden className="absolute top-24 -right-24 size-[28rem] rounded-full bg-accent-soft blur-2xl md:size-[34rem]" />

      <div className="container-page relative grid items-center gap-14 md:grid-cols-[1.1fr_0.9fr]">
        <Reveal>
          {settings.heroEyebrow && (
            <span className="inline-block rounded-full bg-accent-soft px-4 py-1.5 font-heading text-sm text-accent-dark">
              {settings.heroEyebrow}
            </span>
          )}
          <h1 className="mt-5 text-4xl md:text-[3.4rem]">{settings.heroHeading}</h1>
          {settings.heroText && <p className="mt-5 max-w-xl text-lg text-muted">{settings.heroText}</p>}
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/#books">Explore the books</ButtonLink>
            <ButtonLink href="/#contact" variant="outline">
              Invite to minister
            </ButtonLink>
          </div>
          {settings.themeScripture && (
            <p className="mt-6 font-heading text-sm text-brown-light italic">{settings.themeScripture}</p>
          )}

          {!!settings.stats?.length && (
            <dl className="mt-12 flex flex-wrap gap-x-8 gap-y-6 sm:gap-x-12">
              {settings.stats.map((s) => (
                <div key={s.label}>
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="font-heading text-4xl font-bold text-brown">{s.value}</dd>
                  <dd className="text-sm text-muted">{s.label}</dd>
                </div>
              ))}
            </dl>
          )}
        </Reveal>

        {featured && (
          <Reveal delay={0.15}>
            <BookMockup cover={featured.cover} coverSrc={featured.coverSrc} title={featured.title} author={fullName(featured.author)} priority />
            <p className="mt-6 text-center font-heading text-sm text-muted">
              Featured: <span className="text-brown">{featured.title}</span>
            </p>
          </Reveal>
        )}
      </div>
    </section>
  );
}
