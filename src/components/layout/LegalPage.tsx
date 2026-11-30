import type { ReactNode } from "react";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <section className="bg-cream-light pt-32 pb-20 md:pt-40">
      <article className="container-page max-w-3xl">
        <h1 className="text-3xl md:text-4xl">{title}</h1>
        <p className="mt-2 text-sm text-muted">Last updated: {updated}</p>
        <div className="mt-10 space-y-6 [&_h2]:mt-10 [&_h2]:text-xl [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2">{children}</div>
      </article>
    </section>
  );
}
