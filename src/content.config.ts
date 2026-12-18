import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const aovSchema = z.object({
  title: z.string(),
  section: z.string(),
  order: z.number(),
  summary: z.string(),
  status: z.string().default('draft'),
  wide: z.boolean().default(false),
  sources: z.array(z.string()).default([]),
});

const aov = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/aov' }),
  schema: aovSchema,
});

const aovVi = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/aov-vi' }),
  schema: aovSchema,
});

export const collections = { aov, aovVi };
