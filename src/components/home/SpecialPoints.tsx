import { FeatureIcon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { SectionTitle } from "@/components/ui/SectionTitle";
import type { FeaturePoint } from "@/lib/types";

/** "What makes these books special" — icon cards with the orange corner accent (reference A). */
export function SpecialPoints({ points, title = "What makes these books special" }: { points?: FeaturePoint[]; title?: string }) {
  if (!points?.length) return null;
  return (
    <section className="bg-cream-light py-20 md:py-28">
      <div className="container-page">
        <SectionTitle title={title} />
        <div className="grid gap-8 md:grid-cols-3">
          {points.map((p, i) => (
            <Reveal key={p.title} delay={i * 0.08}>
              <div className="relative h-full overflow-hidden rounded-card bg-paper p-8 shadow-card">
                <span aria-hidden className="absolute top-0 left-0 h-10 w-1 rounded-br bg-accent" />
                <span className="grid size-14 place-items-center rounded-full bg-accent-soft text-accent">
                  <FeatureIcon name={p.icon} className="size-6" />
                </span>
                <h3 className="mt-6 text-xl">{p.title}</h3>
                {p.text && <p className="mt-3 text-[0.95rem] text-muted">{p.text}</p>}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
