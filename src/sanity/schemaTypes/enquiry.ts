import { MailIcon } from "lucide-react";
import { defineField, defineType } from "sanity";

/** Backup of contact-form submissions (the form itself opens WhatsApp). Written by the server only. */
export const enquiry = defineType({
  name: "enquiry",
  title: "Enquiry",
  type: "document",
  icon: MailIcon,
  readOnly: true,
  fields: [
    defineField({ name: "name", type: "string" }),
    defineField({ name: "contact", title: "Phone or email", type: "string" }),
    defineField({
      name: "kind",
      title: "Type",
      type: "string",
      options: { list: ["Invitation", "Book enquiry", "Prayer request", "General"] },
    }),
    defineField({ name: "subject", type: "string" }),
    defineField({ name: "message", type: "text" }),
    defineField({ name: "submittedAt", type: "datetime" }),
  ],
  orderings: [{ title: "Newest", name: "newest", by: [{ field: "submittedAt", direction: "desc" }] }],
  preview: {
    select: { title: "name", subtitle: "subject", kind: "kind" },
    prepare: ({ title, subtitle, kind }) => ({ title: title || "Unnamed", subtitle: [kind, subtitle].filter(Boolean).join(" · ") }),
  },
});
