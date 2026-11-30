import type { Metadata } from "next";
import { BackToTop } from "@/components/layout/BackToTop";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { getSettings } from "@/lib/data";
import { siteUrl } from "@/sanity/env";
import { SanityLive } from "@/sanity/live";
import { DEFAULT_OG_IMAGE } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const title = s.siteTitle || "Pst. Jesse Dazema";
  return {
    metadataBase: new URL(siteUrl),
    title: { default: title, template: `%s · ${title}` },
    description:
      s.seoDescription ||
      "Books and messages by Pst. Jesse Dazema and Dcns. Lucy Dazema. Read the opening chapters free and download the full books with a donation.",
    openGraph: { type: "website", siteName: title, images: [DEFAULT_OG_IMAGE] },
    twitter: { card: "summary_large_image", images: [DEFAULT_OG_IMAGE.url] },
  };
}

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const settings = await getSettings();
  const brand = settings.siteTitle || "Pst. Jesse Dazema";

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[60] rounded bg-accent px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Navbar brand={brand} socials={settings.socials} />
      <main id="main">{children}</main>
      <Footer brand={brand} socials={settings.socials} />
      <BackToTop />
      <SanityLive includeDrafts={false} />
    </>
  );
}
