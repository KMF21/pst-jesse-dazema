import { PlayCircle } from "lucide-react";
import { LiteYouTube } from "@/components/home/LiteYouTube";
import { Reveal } from "@/components/ui/Reveal";
import { SectionTitle } from "@/components/ui/SectionTitle";
import type { Message } from "@/lib/types";
import { youtubeId } from "@/lib/utils";

export function Messages({ messages, channelUrl }: { messages: Message[]; channelUrl?: string }) {
  return (
    <section id="messages" className="scroll-mt-24 bg-cream py-20 md:py-28">
      <div className="container-page">
        <SectionTitle
          eyebrow="Watch"
          title="Recommended messages"
          intro="A few messages selected by Pst. Jesse Dazema."
        />

        {messages.length ? (
          <div className="grid gap-8 md:grid-cols-3">
            {messages.map((m, i) => {
              const id = youtubeId(m.youtubeUrl);
              return (
                <Reveal key={m._id} delay={i * 0.08}>
                  <article className="h-full overflow-hidden rounded-card bg-paper shadow-card">
                    {id && <LiteYouTube id={id} title={m.title} />}
                    <div className="p-6">
                      {m.scripture && <p className="font-heading text-sm text-accent">{m.scripture}</p>}
                      <h3 className="mt-1 text-lg">{m.title}</h3>
                      {m.description && <p className="mt-2 text-sm text-muted">{m.description}</p>}
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        ) : (
          <div className="mx-auto max-w-xl rounded-card border border-dashed border-line bg-paper/60 p-10 text-center text-muted">
            <PlayCircle className="mx-auto mb-3 text-accent" size={36} aria-hidden />
            Messages will appear here once they are added in the Studio.
          </div>
        )}

        {channelUrl && (
          <p className="mt-10 text-center">
            <a href={channelUrl} target="_blank" rel="noopener noreferrer" className="font-heading text-accent hover:underline">
              Visit the YouTube channel →
            </a>
          </p>
        )}
      </div>
    </section>
  );
}
