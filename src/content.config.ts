import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const aov = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/aov' }),
  schema: z.object({
    title: z.string(),
    section: z.string(),
    order: z.number(),
    summary: z.string(),
    status: z.string().default('draft'),
    sources: z.array(z.string()).default([]),
  }),
});

export const collections = { aov };
