import type { SchemaTypeDefinition } from "sanity";
import { author } from "./author";
import { book } from "./book";
import { enquiry } from "./enquiry";
import { faq } from "./faq";
import { message } from "./message";
import { featurePoint, socialLink, stat } from "./objects";
import { siteSettings } from "./siteSettings";

export const schemaTypes: SchemaTypeDefinition[] = [
  siteSettings,
  author,
  book,
  message,
  faq,
  enquiry,
  socialLink,
  featurePoint,
  stat,
];

export const SINGLETONS = ["siteSettings"];
