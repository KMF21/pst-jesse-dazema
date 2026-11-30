import Link from "next/link";
import { SocialIcons } from "@/components/ui/SocialIcons";
import type { SocialLink } from "@/lib/types";

export function Footer({ brand, socials }: { brand: string; socials?: SocialLink[] }) {
  return (
    <footer className="border-t border-line bg-paper">
      <div className="container-page flex flex-col items-center gap-5 py-10 text-center text-sm text-muted">
        <p className="font-heading text-lg text-brown">{brand}</p>
        <SocialIcons links={socials} />
        <nav aria-label="Legal" className="flex gap-5">
          <Link href="/privacy" className="hover:text-accent">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-accent">
            Donation terms
          </Link>
        </nav>
        <p>
          © <CurrentYear /> {brand}. All rights reserved.
        </p>
        <p>
          Built by{" "}
          <a href="https://www.kmfenterprise.ng" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
            KMF Enterprise
          </a>
        </p>
      </div>
    </footer>
  );
}

async function CurrentYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}
