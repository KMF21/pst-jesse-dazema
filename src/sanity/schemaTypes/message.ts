import { PlayCircleIcon } from "lucide-react";
import { defineField, defineType } from "sanity";

const YOUTUBE_RE = /^(https?:\/\/)?(www\.|m\.)?(youtube\.com\/(watch\?v=|live\/|shorts\/|embed\/)|youtu\.be\/)[\w-]{11}/;

export const message = defineType({
  name: "message",
  title: "Message (YouTube)",
  type: "document",
  icon: PlayCircleIcon,
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "youtubeUrl",
      title: "YouTube link",
      type: "url",
      description: "Paste the video link from YouTube.",
      validation: (r) =>
        r.required().custom((url) => !url || YOUTUBE_RE.test(url) || "Must be a YouTube video link"),
    }),
    defineField({ name: "preachedOn", title: "Date", type: "date" }),
    defineField({ name: "scripture", title: "Scripture reference", type: "string" }),
    defineField({ name: "description", type: "text", rows: 3 }),
    defineField({
      name: "featured",
      type: "boolean",
      description: "Show on the homepage (pick 2–3).",
      initialValue: true,
    }),
    defineField({ name: "order", title: "Display order", type: "number" }),
  ],
  orderings: [{ title: "Display order", name: "orderAsc", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "scripture" } },
});
