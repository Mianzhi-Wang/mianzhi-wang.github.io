/**
 * Typed build-time data loaders for all structured YAML metadata files.
 * Every file is parsed and validated against the shared Zod schemas in `src/utils/schemas.mjs`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { getCollection } from 'astro:content';
import YAML from 'yaml';
import type { z } from 'zod';
import {
  cvFileSchema,
  galleryFileSchema,
  hobbiesFileSchema,
  siteConfigSchema,
  talksFileSchema,
} from './schemas.mjs';

export type SiteConfig = z.infer<typeof siteConfigSchema>;
export type TalksData = z.infer<typeof talksFileSchema>;
export type TalkItem = TalksData['items'][number];
export type CvData = z.infer<typeof cvFileSchema>;
export type HobbiesData = z.infer<typeof hobbiesFileSchema>;
export type GalleryData = z.infer<typeof galleryFileSchema>;

const dataDir = path.resolve(process.cwd(), 'src', 'data');

function loadYaml<S extends z.ZodTypeAny>(filename: string, schema: S): z.output<S> {
  const fullPath = path.join(dataDir, filename);
  const raw = YAML.parse(fs.readFileSync(fullPath, 'utf8'));
  return schema.parse(raw);
}

let cachedSite: SiteConfig | null = null;

export function getSiteConfig(): SiteConfig {
  if (!cachedSite) {
    cachedSite = loadYaml('site.yaml', siteConfigSchema);
  }
  return cachedSite;
}

export function getCanonicalQrUrl(site: SiteConfig = getSiteConfig()): string {
  const origin = site.deployment.siteUrl.replace(/\/+$/, '');
  const base =
    site.deployment.basePath === '/' ? '' : `/${site.deployment.basePath.replace(/^\/+|\/+$/g, '')}`;
  const target =
    site.deployment.qrTargetPath === '/'
      ? '/'
      : `/${site.deployment.qrTargetPath.replace(/^\/+|\/+$/g, '')}/`;
  return `${origin}${base}${target}`;
}

export function getTalks(): TalkItem[] {
  const data = loadYaml('talks.yaml', talksFileSchema);
  return data.items
    .filter((item) => !item.draft)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getCvData(): CvData {
  return loadYaml('cv.yaml', cvFileSchema);
}

export function getHobbiesData(): HobbiesData {
  const data = loadYaml('hobbies.yaml', hobbiesFileSchema);
  return {
    intro: data.intro,
    items: data.items.filter((item) => !item.draft),
  };
}

export function getGalleryData(): GalleryData {
  const data = loadYaml('gallery.yaml', galleryFileSchema);
  return {
    intro: data.intro,
    photos: data.photos
      .filter((photo) => !photo.draft)
      .sort((a, b) => b.date.localeCompare(a.date)),
  };
}

export async function getPublishedPublications() {
  const entries = await getCollection('publications', ({ data }) => !data.draft);
  return entries.sort((a, b) => {
    if (b.data.year !== a.data.year) return b.data.year - a.data.year;
    return (b.data.month ?? 0) - (a.data.month ?? 0);
  });
}
