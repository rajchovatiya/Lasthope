import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Blog posts, guides and remedies. One Markdown file = one page at /blog/<file-name>/
const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    /** Shown in Google results (aim for 140–160 characters). */
    description: z.string(),
    category: z.enum(['Guide', 'Remedy', 'Client story']),
    /** Cover image path without extension: expects <image>.webp (4:5). */
    image: z.string(),
    imageAlt: z.string(),
    published: z.coerce.date(),
    updated: z.coerce.date().optional(),
    /** 2–3 sentence answer at the top — often used by Google as the snippet. */
    quickAnswer: z.string(),
    keywords: z.array(z.string()).default([]),
    faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
    related: z.array(z.string()).default([]),
  }),
});

export const collections = { blog };
