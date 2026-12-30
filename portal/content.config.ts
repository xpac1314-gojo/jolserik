import { defineCollection, z } from "astro:content";
import { file, glob } from "astro/loaders";
import { listingSchema } from "./lib/schema.mjs";
export const collections = {
  directory: defineCollection({
    loader: file("portal/data/opportunities.json"),
    schema: listingSchema,
  }),
  articles: defineCollection({
    loader: glob({
      pattern: "*/*.md",
      base: "portal/data/articles",
      generateId: ({ entry }) => entry.replace(/\.md$/, ""),
    }),
    schema: z.object({
      listingId: z.string(),
      lang: z.enum(["kk", "zh", "ru", "en"]),
    }),
  }),
  guides: defineCollection({
    loader: glob({
      pattern: "*/*.md",
      base: "portal/data/guides",
      generateId: ({ entry }) => entry.replace(/\.md$/, ""),
    }),
    schema: z.object({
      title: z.string(),
      slug: z.string(),
      lang: z.enum(["kk", "zh", "ru", "en"]),
      group: z.string(),
      updated: z.string(),
      source: z.string().url(),
    }),
  }),
};
