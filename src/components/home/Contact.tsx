import { Mail, MapPin, MessageCircle } from "lucide-react";
import { ContactForm } from "@/components/home/ContactForm";
import type { SiteSettings } from "@/lib/types";
import { toWhatsAppNumber } from "@/lib/utils";

export function Contact({ settings }: { settings: NonNullable<SiteSettings> }) {
  const wa = toWhatsAppNumber(settings.whatsappNumber || "");
  return (
    <section id="contact" className="scroll-mt-24 bg-cream py-20 md:py-28">
      <div className="container-page grid gap-12 md:grid-cols-2">
        <div>
          <p className="font-heading text-sm font-semibold tracking-[0.18em] text-ink uppercase">Contact</p>
          <h2 className="mt-3 text-3xl md:text-[2.6rem]">Invitations, enquiries and prayer requests</h2>
          <p className="mt-5 text-lg text-muted">
            To invite Pst. Jesse Dazema to minister, ask about the books or share a prayer request, send a message.
          </p>
          <ul className="mt-8 flex flex-col gap-4">
            {wa && (
              <li className="flex items-center gap-3">
                <MessageCircle className="text-accent" size={20} aria-hidden />
                <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                  WhatsApp: +{wa}
                </a>
              </li>
            )}
            {settings.email && (
              <li className="flex items-center gap-3">
                <Mail className="text-accent" size={20} aria-hidden />
                <a href={`mailto:${settings.email}`} className="hover:text-accent">
                  {settings.email}
                </a>
              </li>
            )}
            {settings.location && (
              <li className="flex items-center gap-3">
                <MapPin className="text-accent" size={20} aria-hidden />
                {settings.location}
              </li>
            )}
          </ul>
        </div>
        <ContactForm whatsappNumber={wa} />
      </div>
    </section>
  );
}
