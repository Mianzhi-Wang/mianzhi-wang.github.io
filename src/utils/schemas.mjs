/**
 * Canonical Zod schemas shared by Astro build-time loaders and `scripts/validate-content.mjs`.
 * Keeping all content contracts in one module guarantees that schema validation never drifts
 * between the website build and standalone CLI checks.
 */
import { z } from 'zod';

/** Bilingual text object used across all user-visible fields. */
export const bilingualTextSchema = z.object({
  en: z.string().min(1, 'English text is required'),
  zh: z.string().min(1, 'Chinese text is required'),
});

/** Optional URL field that accepts either a valid http(s) URL or an empty string. */
const optionalUrl = z
  .union([z.string().url(), z.literal('')])
  .optional()
  .default('');

/** Optional link that may be an external URL or a site-relative path (e.g. `/files/paper.pdf`). */
const optionalLink = z
  .union([z.string().url(), z.string().startsWith('/'), z.literal('')])
  .optional()
  .default('');

/** Schema for `src/data/site.yaml` (Single Source of Truth). */
export const siteConfigSchema = z.object({
  lastUpdated: z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/, 'lastUpdated must use YYYY-MM or YYYY-MM-DD format'),
  deployment: z.object({
    siteUrl: z.string().url('deployment.siteUrl must be a valid full URL'),
    basePath: z.string().startsWith('/', 'deployment.basePath must start with "/"').default('/'),
    qrTargetPath: z.string().startsWith('/').default('/'),
  }),
  profile: z.object({
    name: bilingualTextSchema,
    pronunciation: z.string().optional().default(''),
    shortName: z.string().min(1),
    role: bilingualTextSchema,
    department: bilingualTextSchema,
    institution: bilingualTextSchema,
    location: bilingualTextSchema,
    tagline: bilingualTextSchema,
    bio: z.object({
      en: z.array(z.string().min(1)).min(1),
      zh: z.array(z.string().min(1)).min(1),
    }),
    plainWordsNote: z
      .object({
        label: bilingualTextSchema,
        text: bilingualTextSchema,
      })
      .optional(),
    researchInterests: z.object({
      en: z.array(z.string().min(1)).min(1),
      zh: z.array(z.string().min(1)).min(1),
    }),
    avatar: z.string().startsWith('/'),
    avatarAlt: bilingualTextSchema,
  }),
  contact: z.object({
    email: z.string().email('contact.email must be a valid academic email address'),
    office: bilingualTextSchema.optional(),
    vcard: z.object({
      firstName: z.string().min(1),
      lastName: z.string().min(1),
      organization: z.string().min(1),
      title: z.string().min(1),
      note: z.string().optional().default(''),
    }),
  }),
  links: z.object({
    googleScholar: optionalUrl,
    orcid: optionalUrl,
    github: optionalUrl,
    linkedin: optionalUrl,
    universityProfile: optionalUrl,
    researchGate: optionalUrl,
    bluesky: optionalUrl,
    xTwitter: optionalUrl,
  }),
  features: z.object({
    showResearch: z.boolean().default(true),
    showTalks: z.boolean().default(true),
    showCv: z.boolean().default(true),
    showBeyond: z.boolean().default(true),
    showCard: z.boolean().default(true),
  }),
  seo: z.object({
    titleTemplate: bilingualTextSchema,
    description: bilingualTextSchema,
  }),
});

/** Schema for each entry in `src/content/publications/*.yaml`. */
export const publicationSchema = z.object({
  title: z.string().min(1),
  authors: z.array(z.string().min(1)).min(1),
  highlightAuthor: z.string().min(1),
  venue: bilingualTextSchema,
  year: z.number().int().min(1990).max(2100),
  month: z.number().int().min(1).max(12).optional(),
  type: z.enum(['journal', 'conference', 'project']),
  selected: z.boolean().default(false),
  status: bilingualTextSchema.optional(),
  summary: bilingualTextSchema,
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
});

/** Schema for `src/data/talks.yaml`. */
export const talkItemSchema = z.object({
  id: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/, 'date must use YYYY-MM or YYYY-MM-DD format'),
  kind: z.enum(['talk', 'poster', 'news', 'award']),
  title: bilingualTextSchema,
  event: bilingualTextSchema,
  location: bilingualTextSchema.optional(),
  summary: bilingualTextSchema.optional(),
  links: z
    .object({
      slides: optionalLink,
      poster: optionalLink,
      video: optionalUrl,
      details: optionalUrl,
    })
    .default({}),
  image: z.union([z.string().startsWith('/images/'), z.literal('')]).optional().default(''),
  imageAlt: bilingualTextSchema.optional(),
  featured: z.boolean().default(true),
  draft: z.boolean().default(false),
});

export const talksFileSchema = z.object({
  items: z.array(talkItemSchema),
});

/** Schema for `src/data/cv.yaml`. */
const cvTimelineEntrySchema = z.object({
  period: bilingualTextSchema,
  title: bilingualTextSchema,
  organization: bilingualTextSchema,
  location: bilingualTextSchema.optional(),
  details: z
    .object({
      en: z.array(z.string().min(1)),
      zh: z.array(z.string().min(1)),
    })
    .optional(),
});

export const cvFileSchema = z.object({
  pdfPath: z.string().startsWith('/'),
  lastUpdated: z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/),
  education: z.array(cvTimelineEntrySchema).min(1),
  experience: z.array(cvTimelineEntrySchema).default([]),
  awards: z
    .array(
      z.object({
        year: z.string().min(1),
        title: bilingualTextSchema,
        issuer: bilingualTextSchema,
      }),
    )
    .default([]),
  service: z
    .array(
      z.object({
        period: bilingualTextSchema,
        role: bilingualTextSchema,
        venue: bilingualTextSchema,
      }),
    )
    .default([]),
  patents: z
    .array(
      z.object({
        year: z.string().min(1),
        title: bilingualTextSchema,
        number: z.string().min(1),
        authors: z.string().min(1),
      }),
    )
    .default([]),
  skills: z
    .array(
      z.object({
        category: bilingualTextSchema,
        items: z.object({
          en: z.array(z.string().min(1)).min(1),
          zh: z.array(z.string().min(1)).min(1),
        }),
      }),
    )
    .default([]),
});

/** Schema for `src/data/hobbies.yaml`. */
export const hobbiesFileSchema = z.object({
  intro: bilingualTextSchema,
  items: z.array(
    z.object({
      id: z.string().min(1),
      icon: z.enum(['camera', 'book', 'compass', 'music', 'coffee', 'mountain', 'sparkles', 'waves']),
      title: bilingualTextSchema,
      description: bilingualTextSchema,
      tags: z
        .object({
          en: z.array(z.string().min(1)),
          zh: z.array(z.string().min(1)),
        })
        .optional(),
      draft: z.boolean().default(false),
    }),
  ),
});

/** Schema for `src/data/gallery.yaml`. */
export const galleryFileSchema = z.object({
  intro: bilingualTextSchema,
  photos: z.array(
    z.object({
      id: z.string().min(1),
      image: z.string().startsWith('/images/'),
      video: z.union([z.string().startsWith('/images/'), z.literal('')]).optional().default(''),
      alt: bilingualTextSchema,
      caption: bilingualTextSchema,
      location: bilingualTextSchema,
      date: z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/),
      camera: z.string().optional().default(''),
      featured: z.boolean().default(false),
      album: bilingualTextSchema.optional(),
      coords: z.tuple([z.number().min(-90).max(90), z.number().min(-180).max(180)]).optional(),
      draft: z.boolean().default(false),
    }),
  ),
});
