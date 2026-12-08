import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    /** Publish date. Drives ordering, RSS and JSON-LD. */
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    /** Lowercase, URL-safe. Each tag gets a page at /blog/tag/<tag>. */
    tags: z.array(z.string()).default([]),
    /** Languages/tools on show, e.g. ["Google Apps Script", "Sheets"]. */
    stack: z.array(z.string()).default([]),
    /** Slug of the project this belongs to, used for related links. */
    project: z.string().optional(),
    /** External live demo / sheet / repo. */
    demo: z.string().url().optional(),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts };
