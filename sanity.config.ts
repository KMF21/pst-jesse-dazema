"use client";

import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { apiVersion, dataset, PRIVATE_FILTER, projectId } from "./src/sanity/env";
import { librarySchemaTypes } from "./src/sanity/library/schema";
import { SINGLETONS, schemaTypes } from "./src/sanity/schemaTypes";
import { structure } from "./src/sanity/structure";

export default defineConfig([
  {
    name: "content",
    title: "Content",
    subtitle: "Public website content",
    basePath: "/studio/content",
    projectId,
    dataset,
    schema: {
      types: schemaTypes,
      // Hide singletons from "Create new document"
      templates: (templates) => templates.filter(({ schemaType }) => !SINGLETONS.includes(schemaType)),
    },
    document: {
      // No duplicate/delete for singletons
      actions: (actions, { schemaType }) =>
        SINGLETONS.includes(schemaType)
          ? actions.filter(({ action }) => action && ["publish", "discardChanges", "restore"].includes(action))
          : actions,
    },
    plugins: [structureTool({ structure }), visionTool({ defaultApiVersion: apiVersion })],
  },
  {
    name: "library",
    title: "Library (private)",
    subtitle: "Book files and donations",
    basePath: "/studio/library",
    projectId,
    dataset,
    schema: {
      types: librarySchemaTypes,
      // Records are created only by the upload script and the payment flow, which give them
      // private "library." IDs. Creating them here would make them public, so it's disabled.
      templates: (templates) => templates.filter(({ schemaType }) => !["donation", "bookFile"].includes(schemaType)),
    },
    document: {
      actions: (actions, { schemaType }) =>
        ["donation", "bookFile"].includes(schemaType)
          ? actions.filter(({ action }) => action !== "duplicate")
          : actions,
    },
    plugins: [
      structureTool({
        structure: (S) =>
          S.list()
            .title("Library")
            .items([
              S.listItem()
                .title("Book files")
                .schemaType("bookFile")
                .child(S.documentList().title("Book files").schemaType("bookFile").filter(`_type == "bookFile" && ${PRIVATE_FILTER}`)),
              S.listItem()
                .title("Donations")
                .schemaType("donation")
                .child(
                  S.documentList()
                    .title("Donations")
                    .schemaType("donation")
                    .filter(`_type == "donation" && ${PRIVATE_FILTER}`)
                    .defaultOrdering([{ field: "paidAt", direction: "desc" }]),
                ),
            ]),
      }),
    ],
  },
]);
