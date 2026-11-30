import { BookOpen, CalendarDays, CheckCircle2, Languages, UserRound } from "lucide-react";
import type { Metadata } from "next";
import { PortableText } from "next-sanity";
import Image from "next/image";
import { notFound } from "next/navigation";
import { BookMockup } from "@/components/books/BookMockup";
import { DonateForm } from "@/components/books/DonateForm";
import { LiteYouTube } from "@/components/home/LiteYouTube";
import { SpecialPoints } from "@/components/home/SpecialPoints";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { DONATION_DEFAULTS, getBook, getBooks } from "@/lib/data";
import { fullName, youtubeId } from "@/lib/utils";
import { urlFor } from "@/sanity/image";

export async function generateStaticParams() {
  const books = await getBooks();
  return books.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: PageProps<"/books/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const book = await getBook(slug);
  if (!book) return {};
  const image = book.cover?.asset ? urlFor(book.cover).width(1200).height(630).fit("fill").bg("FAF0E8").url() : undefined;
  return {
    title: book.title,
    description: book.summary,
    openGraph: { title: book.title, description: book.summary, images: image ? [{ url: image, width: 1200, height: 630 }] : undefined },
  };
}

export default async function BookPage({ params }: PageProps<"/books/[slug]">) {
  const { slug } = await params;
  const book = await getBook(slug);
  if (!book) notFound();

  const author = fullName(book.author);
  const topic = book.topics?.[0];
  const videoId = book.relatedMessage?.youtubeUrl ? youtubeId(book.relatedMessage.youtubeUrl) : null;
  const meta = [
    book.pageCount && { icon: BookOpen, label: "Pages", value: String(book.pageCount) },
    book.language && { icon: Languages, label: "Language", value: book.language },
    book.yearPublished && { icon: CalendarDays, label: "Published", value: String(book.yearPublished) },
    book.author && { icon: UserRound, label: "Author", value: author },
  ].filter(Boolean) as { icon: typeof BookOpen; label: string; value: string }[];

  return (
    <>
      {/* Hero (reference A) */}
      <section className="relative overflow-hidden bg-cream-light pt-32 pb-16 md:pt-40 md:pb-24">
        <div aria-hidden className="absolute top-24 -right-24 size-[28rem] rounded-full bg-accent-soft blur-2xl" />
        <div className="container-page relative grid items-center gap-14 md:grid-cols-[1.1fr_0.9fr]">
          <Reveal>
            {topic && (
              <span className="inline-block rounded-full bg-accent-soft px-4 py-1.5 font-heading text-sm text-accent-dark">{topic}</span>
            )}
            <h1 className="mt-5 text-4xl md:text-[3.2rem]">{book.title}</h1>
            {book.subtitle && <p className="mt-3 font-heading text-xl text-brown-light">{book.subtitle}</p>}
            <p className="mt-5 font-heading">
              By <span className="font-semibold text-brown">{author}</span>
            </p>
            {book.summary && <p className="mt-4 max-w-xl text-lg text-muted">{book.summary}</p>}
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href={`/read/${book.slug}`}>Read online free</ButtonLink>
              <ButtonLink href="#donate" variant="outline">
                {book.isFree ? "Free download" : "Donate & download"}
              </ButtonLink>
            </div>
          </Reveal>
          <Reveal delay={0.15}>
            <BookMockup cover={book.cover} title={book.title} author={author} priority />
          </Reveal>
        </div>
      </section>

      {/* About the book */}
      <section className="bg-cream py-20 md:py-28">
        <div className="container-page grid gap-14 md:grid-cols-2">
          <Reveal>
            {!!meta.length && (
              <dl className="grid grid-cols-2 gap-6 rounded-card bg-paper p-6 shadow-card md:p-8">
                {meta.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex gap-3">
                    <Icon className="mt-1 shrink-0 text-accent" size={20} aria-hidden />
                    <div>
                      <dt className="text-sm text-muted">{label}</dt>
                      <dd className="font-heading font-semibold text-ink">{value}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            )}
            {book.authorFull?.shortBio && (
              <div className="mt-8 flex gap-4 rounded-card bg-paper/70 p-6">
                {book.authorFull.portrait?.asset && (
                  <Image
                    src={urlFor(book.authorFull.portrait).width(160).height(160).fit("crop").url()}
                    alt={fullName(book.authorFull)}
                    width={64}
                    height={64}
                    className="size-16 shrink-0 rounded-full object-cover"
                  />
                )}
                <div>
                  <p className="font-heading font-semibold text-brown">About {fullName(book.authorFull)}</p>
                  <p className="mt-1 text-sm text-muted">{book.authorFull.shortBio}</p>
                </div>
              </div>
            )}
          </Reveal>

          <Reveal delay={0.1}>
            <h2 className="text-3xl md:text-4xl">About the book</h2>
            <div className="mt-5 space-y-4">
              {book.description?.length ? (
                <PortableText value={book.description as never} />
              ) : (
                <p className="text-muted">A full description of this book is coming soon.</p>
              )}
            </div>
            {!!book.highlights?.length && (
              <>
                <h3 className="mt-10 text-xl">What you&apos;ll discover</h3>
                <ul className="mt-4 space-y-3">
                  {book.highlights.map((h) => (
                    <li key={h} className="flex gap-3">
                      <CheckCircle2 className="mt-0.5 shrink-0 text-accent" size={20} aria-hidden />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Reveal>
        </div>
      </section>

      <SpecialPoints points={book.specialPoints} title="What makes this book special" />

      {/* Donate */}
      <section id="donate" className="scroll-mt-24 bg-cream py-20 md:py-28">
        <div className="container-page grid items-center gap-12 md:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="font-heading text-sm font-semibold tracking-[0.18em] text-accent uppercase">Keep a copy</p>
            <h2 className="mt-2 text-3xl md:text-4xl">{book.isFree ? "Download the PDF" : "Give what you can, download the PDF"}</h2>
            <p className="mt-4 text-muted">
              Reading online is always free. {book.isFree ? "" : "A donation of any amount supports the ministry and lets you keep the book to read offline, on any device."}
            </p>
            <ButtonLink href={`/read/${book.slug}`} variant="outline" className="mt-6">
              Or read it online now
            </ButtonLink>
          </div>
          <DonateForm
            slug={book.slug}
            title={book.title}
            isFree={book.isFree}
            minimum={book.minimumDonation ?? DONATION_DEFAULTS.minimum}
            suggested={book.suggestedDonation ?? DONATION_DEFAULTS.suggested}
            quickAmounts={book.quickAmounts?.length ? book.quickAmounts : DONATION_DEFAULTS.quick}
          />
        </div>
      </section>

      {book.relatedMessage && videoId && (
        <section className="bg-cream-light py-20">
          <div className="container-page max-w-3xl">
            <h2 className="mb-6 text-center text-2xl md:text-3xl">The message behind the book</h2>
            <div className="overflow-hidden rounded-card shadow-card">
              <LiteYouTube id={videoId} title={book.relatedMessage.title} />
            </div>
            <p className="mt-4 text-center font-heading text-brown">{book.relatedMessage.title}</p>
          </div>
        </section>
      )}
    </>
  );
}
