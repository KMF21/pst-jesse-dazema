import { UserIcon } from "lucide-react";
import { defineArrayMember, defineField, defineType } from "sanity";

export const author = defineType({
  name: "author",
  title: "Author",
  type: "document",
  icon: UserIcon,
  groups: [
    { name: "profile", title: "Profile", default: true },
    { name: "story", title: "Story" },
    { name: "connect", title: "Connect" },
  ],
  fields: [
    defineField({
      name: "name",
      title: "Full name",
      type: "string",
      description: "e.g. Jesse Dazema",
      group: "profile",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "honorific",
      title: "Title / honorific",
      type: "string",
      description: "Optional. Shown before the name (leave empty for none).",
      group: "profile",
    }),
    defineField({
      name: "slug",
      type: "slug",
      options: { source: "name" },
      group: "profile",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "role",
      title: "Role on the site",
      type: "string",
      options: {
        list: [
          { title: "Primary author (Pastor)", value: "primary" },
          { title: "Co-featured author (Wife)", value: "featured" },
        ],
        layout: "radio",
      },
      initialValue: "primary",
      group: "profile",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "tagline",
      type: "string",
      description: "One line under the name, e.g. State Pastor, Living Faith Church, Taraba",
      group: "profile",
    }),
    defineField({
      name: "portrait",
      type: "image",
      options: { hotspot: true },
      group: "profile",
      fields: [defineField({ name: "alt", type: "string", title: "Alt text" })],
    }),
    defineField({
      name: "signature",
      title: "Signature image",
      type: "image",
      description: "Optional transparent PNG of the handwritten signature, shown on the portrait card.",
      group: "profile",
    }),
    defineField({
      name: "shortBio",
      title: "Short bio",
      type: "text",
      rows: 3,
      description: "One paragraph, used on cards and book pages.",
      group: "story",
      validation: (r) => r.max(400),
    }),
    defineField({
      name: "bio",
      title: "Full bio",
      type: "array",
      of: [defineArrayMember({ type: "block" })],
      group: "story",
    }),
    defineField({
      name: "infoGrid",
      title: "Quick facts",
      type: "array",
      description: "Label/value pairs, e.g. Church → Living Faith Church; Location → Jalingo, Taraba",
      group: "story",
      of: [
        defineArrayMember({
          type: "object",
          name: "fact",
          fields: [
            defineField({ name: "label", type: "string", validation: (r) => r.required() }),
            defineField({ name: "value", type: "string", validation: (r) => r.required() }),
          ],
          preview: { select: { title: "label", subtitle: "value" } },
        }),
      ],
    }),
    defineField({
      name: "journey",
      title: "Ministry journey",
      type: "array",
      description: "Timeline milestones (optional).",
      group: "story",
      of: [
        defineArrayMember({
          type: "object",
          name: "milestone",
          fields: [
            defineField({ name: "period", type: "string", description: "e.g. 2015 – Present" }),
            defineField({ name: "title", type: "string", validation: (r) => r.required() }),
            defineField({ name: "description", type: "text", rows: 3 }),
          ],
          preview: { select: { title: "title", subtitle: "period" } },
        }),
      ],
    }),
    defineField({
      name: "socials",
      title: "Social links",
      type: "array",
      of: [defineArrayMember({ type: "socialLink" })],
      group: "connect",
    }),
  ],
  preview: {
    select: { name: "name", honorific: "honorific", media: "portrait", role: "role" },
    prepare: ({ name, honorific, media, role }) => ({
      title: [honorific, name].filter(Boolean).join(" "),
      subtitle: role === "primary" ? "Primary author" : "Co-featured author",
      media,
    }),
  },
});
