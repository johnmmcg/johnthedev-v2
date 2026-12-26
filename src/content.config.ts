import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const post = z.object({
  title: z.string(),
  description: z.string().optional(),
  author: z.string(),
  tags: z.array(z.string()),
  date: z.string(),
});

export const collections = {
  blog: defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
    schema: post,
  }),
  music: defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./src/content/music" }),
    schema: post,
  }),
};
