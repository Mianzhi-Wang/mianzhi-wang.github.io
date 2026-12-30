/**
 * Astro 5 Content Layer configuration.
 * Registers the `publications` collection stored as individual YAML files
 * in `src/content/publications/`.
 *
 * Keep schema fields synchronized with `publicationSchema` in `src/utils/schemas.mjs`.
 */
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const bilingualText = z.object({
  en: z.string().min(1),
  zh: z.string().min(1),
});

const optionalUrl = z.union([z.string().url(), z.literal('')]).optional().default('');
const optionalLink = z
  .union([z.string().url(), z.string().startsWith('/'), z.literal('')])
  .optional()
  .default('');

const publications = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/publications' }),
  schema: z.object({
    title: z.string().min(1),
    authors: z.array(z.string().min(1)).min(1),
    highlightAuthor: z.string().min(1),
    venue: bilingualText,
    year: z.number().int().min(1990).max(2100),
    month: z.number().int().min(1).max(12).optional(),
    type: z.enum(['journal', 'conference', 'project']),
    selected: z.boolean().default(false),
    status: bilingualText.optional(),
    summary: bilingualText,
    tags: z.array(z.string().min(1)).default([]),
    links: z
      .object({
        pdf: optionalLink,
        doi: optionalUrl,
        code: optionalUrl,
        slides: optionalLink,
        poster: optionalLink,
        project: optionalUrl,
      })
      .default({}),
    bibtex: z.string().optional().default(''),
    draft: z.boolean().default(false),
  }),
});

export const collections = {
  publications,
};
