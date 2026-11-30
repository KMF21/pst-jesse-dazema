import { BookOpenIcon } from "lucide-react";
import { defineArrayMember, defineField, defineType } from "sanity";

export const book = defineType({
  name: "book",
  title: "Book",
  type: "document",
  icon: BookOpenIcon,
  groups: [
    { name: "details", title: "Details", default: true },
    { name: "content", title: "Content" },
    { name: "reading", title: "Reading & download" },
  ],
  fields: [
    // ── Details ─────────────────────────────────────────────
    defineField({ name: "title", type: "string", group: "details", validation: (r) => r.required() }),
    defineField({ name: "subtitle", type: "string", group: "details" }),
    defineField({
      name: "slug",
      type: "slug",
      options: { source: "title" },
      group: "details",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "author",
      type: "reference",
      to: [{ type: "author" }],
      group: "details",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "cover",
      title: "Front cover",
      type: "image",
      options: { hotspot: true },
      group: "details",
      fields: [defineField({ name: "alt", type: "string", title: "Alt text" })],
      validation: (r) => r.required(),
    }),
    defineField({
      name: "topics",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      options: { layout: "tags" },
      description: "Short topic pills, e.g. Faith, Marriage, Leadership",
      group: "details",
    }),
    defineField({ name: "yearPublished", title: "Year published", type: "number", group: "details" }),
    defineField({ name: "pageCount", title: "Page count", type: "number", group: "details" }),
    defineField({ name: "language", type: "string", initialValue: "English", group: "details" }),
    defineField({
      name: "featured",
      type: "boolean",
      description: "Feature in the homepage hero.",
      initialValue: false,
      group: "details",
    }),
    defineField({
      name: "order",
      title: "Display order",
      type: "number",
      description: "Lower numbers show first.",
      group: "details",
    }),

    // ── Content ─────────────────────────────────────────────
    defineField({
      name: "summary",
      title: "Short summary",
      type: "text",
      rows: 3,
      description: "1–2 sentences for book cards and link previews.",
      group: "content",
      validation: (r) => r.max(300),
    }),
    defineField({
      name: "description",
      title: "About the book",
      type: "array",
      of: [defineArrayMember({ type: "block" })],
      group: "content",
    }),
    defineField({
      name: "highlights",
      title: "What you'll discover",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      description: "3–5 short points.",
      group: "content",
      validation: (r) => r.max(6),
    }),
    defineField({
      name: "specialPoints",
      title: "What makes this book special",
      type: "array",
      of: [defineArrayMember({ type: "featurePoint" })],
      group: "content",
      validation: (r) => r.max(3),
    }),
    defineField({
      name: "relatedMessage",
      title: "Related message",
      type: "reference",
      to: [{ type: "message" }],
      description: "Optional — a YouTube message connected to this book.",
      group: "content",
    }),

    // ── Reading & download ──────────────────────────────────
    defineField({
      name: "isFree",
      title: "Free download",
      type: "boolean",
      description: "Turn on to let anyone download without a donation.",
      initialValue: false,
      group: "reading",
    }),
    defineField({
      name: "minimumDonation",
      title: "Minimum donation (₦)",
      type: "number",
      initialValue: 500,
      group: "reading",
      hidden: ({ document }) => Boolean(document?.isFree),
      validation: (r) => r.min(100).integer(),
    }),
    defineField({
      name: "suggestedDonation",
      title: "Suggested donation (₦)",
      type: "number",
      description: "Pre-filled amount the reader sees first.",
      initialValue: 2000,
      group: "reading",
      hidden: ({ document }) => Boolean(document?.isFree),
      validation: (r) =>
        r.integer().custom((value, ctx) => {
          const min = (ctx.document?.minimumDonation as number | undefined) ?? 500;
          return value === undefined || value >= min || "Must be at least the minimum donation";
        }),
    }),
    defineField({
      name: "quickAmounts",
      title: "Quick-pick amounts (₦)",
      type: "array",
      of: [defineArrayMember({ type: "number" })],
      initialValue: [1000, 2000, 5000],
      group: "reading",
      hidden: ({ document }) => Boolean(document?.isFree),
    }),
    defineField({
      name: "previewEndPage",
      title: "Free preview ends at page",
      type: "number",
      description: "Last page readers can view online before being asked to donate (end of chapter 2 or 3).",
      group: "reading",
      validation: (r) => r.min(1).integer(),
    }),
    defineField({
      name: "fileKey",
      title: "Private file key",
      type: "string",
      description:
        "Set by the developer. Points to the PDF and page images in private storage — the PDF is never uploaded to Sanity.",
      group: "reading",
      readOnly: ({ currentUser }) =>
        !currentUser?.roles.some((role) => role.name === "administrator"),
    }),
  ],
  orderings: [
    { title: "Display order", name: "orderAsc", by: [{ field: "order", direction: "asc" }] },
    { title: "Newest", name: "yearDesc", by: [{ field: "yearPublished", direction: "desc" }] },
  ],
  preview: {
    select: { title: "title", author: "author.name", media: "cover", isFree: "isFree" },
    prepare: ({ title, author, media, isFree }) => ({
      title,
      subtitle: [author, isFree ? "Free" : "Donate to download"].filter(Boolean).join(" · "),
      media,
    }),
  },
});
