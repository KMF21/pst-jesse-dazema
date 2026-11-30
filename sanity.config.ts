"use client";

import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { apiVersion, dataset, privateDataset, projectId } from "./src/sanity/env";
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
    subtitle: "Book PDFs and donations",
    basePath: "/studio/library",
    projectId,
    dataset: privateDataset,
    schema: {
      types: librarySchemaTypes,
      templates: (templates) => templates.filter(({ schemaType }) => schemaType !== "donation"),
    },
    plugins: [
      structureTool({
        structure: (S) =>
          S.list()
            .title("Library")
            .items([
              S.documentTypeListItem("bookFile").title("Book files"),
              S.documentTypeListItem("donation").title("Donations"),
            ]),
      }),
    ],
  },
]);
