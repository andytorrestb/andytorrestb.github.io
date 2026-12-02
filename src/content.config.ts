import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const language = z.enum(['en', 'es', 'pt']).default('en');
const source = z.object({ label: z.string(), url: z.url() });
const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects', generateId: ({ entry }) => entry }),
  schema: z.object({
    title: z.string(),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    summary: z.string(),
    categories: z.array(z.string()).min(1),
    status: z.enum(['completed', 'active-development', 'ongoing-research', 'concept-development', 'archived', 'documentation-pending']),
    featured: z.boolean().default(false),
    featuredOrder: z.number().int().nonnegative().default(99),
    coverImage: z.string().optional(),
    coverAlt: z.string().optional(),
    coverCaption: z.string(),
    visual: z.enum(['pyrpod', 'plume', 'thesis', 'design']),
    repository: z.url().optional(),
    publicationLinks: z.array(source).default([]),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    technologies: z.array(z.string()).default([]),
    role: z.string(),
    contributions: z.array(z.string()).default([]),
    evidence: z.string(),
    references: z.array(source).default([]),
    related: z.array(z.string()).default([]),
    language,
    draft: z.boolean().default(false),
  }).refine(data => !data.coverImage || Boolean(data.coverAlt), { message: 'Images require descriptive alternative text' }),
});
const publications = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/publications' }),
  schema: z.object({
    title: z.string(), authors: z.array(z.string()).min(1), venue: z.string(),
    year: z.number().int(), url: z.url().optional(), doi: z.string().optional(),
    paper: z.string().optional(), bibtex: z.string().optional(),
    kind: z.enum(['publication', 'presentation']).default('publication'),
    language, draft: z.boolean().default(true),
  }),
});
const experience = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/experience' }),
  schema: z.object({
    title: z.string(), organization: z.string(), period: z.string(),
    startDate: z.string().optional(), endDate: z.string().optional(), location: z.string().optional(),
    summary: z.string(), order: z.number().int(), source: z.url().optional(),
    language, draft: z.boolean().default(true),
  }),
});
const interests = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/interests' }),
  schema: z.object({ title: z.string(), summary: z.string(), order: z.number().int(),
    status: z.enum(['professional-development', 'concept-development']), language, draft: z.boolean().default(false) }),
});
export const collections = { projects, publications, experience, interests };
