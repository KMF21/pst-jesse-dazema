import { About } from "@/components/home/About";
import { BooksGrid } from "@/components/home/BooksSection";
import { Contact } from "@/components/home/Contact";
import { Faq } from "@/components/home/Faq";
import { Hero } from "@/components/home/Hero";
import { Messages } from "@/components/home/Messages";
import { SpecialPoints } from "@/components/home/SpecialPoints";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { getAuthors, getBooks, getFaqs, getFeaturedMessages, getSettings } from "@/lib/data";

export default async function HomePage() {
  const [settings, books, { pastor, wife }, messages, faqs] = await Promise.all([
    getSettings(),
    getBooks(),
    getAuthors(),
    getFeaturedMessages(),
    getFaqs(),
  ]);

  const featured = books.find((b) => b.featured) ?? books[0];

  return (
    <>
      <Hero settings={settings} featured={featured} />
      <About pastor={pastor} wife={wife} />

      <section id="books" className="scroll-mt-24 bg-cream-light py-20 md:py-28">
        <div className="container-page">
          <SectionTitle
            eyebrow="The books"
            title="Read free. Give what you can."
            intro="Read the opening chapters of any book online. To continue reading and download the full PDF, give a donation of any amount from ₦500."
          />
          <BooksGrid books={books} />
        </div>
      </section>

      <SpecialPoints points={settings.specialPoints} />
      <Messages messages={messages} channelUrl={settings.youtubeChannelUrl} />
      <Faq faqs={faqs} />
      <Contact settings={settings} />
    </>
  );
}
