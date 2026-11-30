import { defineField, defineType } from "sanity";

export const socialLink = defineType({
  name: "socialLink",
  title: "Social link",
  type: "object",
  fields: [
    defineField({
      name: "platform",
      type: "string",
      options: { list: ["Facebook", "Instagram", "YouTube", "X", "TikTok", "LinkedIn", "WhatsApp"] },
      validation: (r) => r.required(),
    }),
    defineField({ name: "url", type: "url", validation: (r) => r.required() }),
  ],
  preview: { select: { title: "platform", subtitle: "url" } },
});

export const featurePoint = defineType({
  name: "featurePoint",
  title: "Feature point",
  type: "object",
  fields: [
    defineField({
      name: "icon",
      type: "string",
      options: {
        list: [
          { title: "Book", value: "book" },
          { title: "Heart", value: "heart" },
          { title: "Light bulb", value: "lightbulb" },
          { title: "Cross", value: "cross" },
          { title: "Users", value: "users" },
          { title: "Sprout (growth)", value: "sprout" },
          { title: "Shield", value: "shield" },
          { title: "Quote", value: "quote" },
        ],
      },
      initialValue: "book",
    }),
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "text", type: "text", rows: 3 }),
  ],
  preview: { select: { title: "title", subtitle: "text" } },
});

export const stat = defineType({
  name: "stat",
  title: "Stat",
  type: "object",
  fields: [
    defineField({ name: "value", type: "string", description: "e.g. 4, 20+", validation: (r) => r.required() }),
    defineField({ name: "label", type: "string", description: "e.g. Books written", validation: (r) => r.required() }),
  ],
  preview: { select: { title: "value", subtitle: "label" } },
});
