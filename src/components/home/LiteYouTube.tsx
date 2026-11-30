"use client";

import { Play } from "lucide-react";
import { useState } from "react";

/** Loads only a thumbnail until tapped — keeps the page fast on mobile data. */
export function LiteYouTube({ id, title }: { id: string; title: string }) {
  const [active, setActive] = useState(false);

  return (
    <div className="relative aspect-video bg-ink">
      {active ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      ) : (
        <button type="button" onClick={() => setActive(true)} className="group absolute inset-0" aria-label={`Play: ${title}`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- small static YouTube thumbnail */}
          <img
            src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover opacity-90 transition-opacity group-hover:opacity-100"
          />
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid size-16 place-items-center rounded-full bg-accent text-white shadow-float transition-transform group-hover:scale-110">
              <Play size={26} className="ml-1" fill="currentColor" />
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
