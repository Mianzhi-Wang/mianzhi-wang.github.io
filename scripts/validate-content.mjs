/**
 * Content & Asset Integrity Validator
 *
 * Validates every structured YAML file against the canonical Zod schemas in
 * `src/utils/schemas.mjs` and confirms that all referenced local assets
 * (avatar, gallery images, CV PDF, generated vCard/QR files) exist under `public/`.
 *
 * Run via: `npm run validate:content` (also included in `npm run check` and `prebuild`).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';
import {
  cvFileSchema,
  galleryFileSchema,
  hobbiesFileSchema,
  publicationSchema,
  siteConfigSchema,
  talksFileSchema,
} from '../src/utils/schemas.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(rootDir, 'public');
const errors = [];

function parseYamlFile(relativePath, schema) {
  const fullPath = path.join(rootDir, relativePath);
  if (!fs.existsSync(fullPath)) {
    errors.push(`Missing required file: ${relativePath}`);
    return null;
  }
  try {
    const raw = YAML.parse(fs.readFileSync(fullPath, 'utf8'));
    const result = schema.safeParse(raw);
    if (!result.success) {
      for (const issue of result.error.issues) {
        errors.push(`${relativePath} -> ${issue.path.join('.') || '(root)'}: ${issue.message}`);
      }
      return null;
    }
    return result.data;
  } catch (err) {
    errors.push(`${relativePath}: YAML syntax error — ${err.message}`);
    return null;
  }
}

function assertPublicAssetExists(assetPath, sourceLabel) {
  if (!assetPath || !assetPath.startsWith('/')) return;
  const diskPath = path.join(publicDir, assetPath.replace(/^\/+/, ''));
  if (!fs.existsSync(diskPath)) {
    errors.push(`${sourceLabel}: referenced public asset not found -> public/${assetPath.replace(/^\/+/, '')}`);
  }
}

// 1. Validate core YAML files
const site = parseYamlFile('src/data/site.yaml', siteConfigSchema);
const talks = parseYamlFile('src/data/talks.yaml', talksFileSchema);
const cv = parseYamlFile('src/data/cv.yaml', cvFileSchema);
const hobbies = parseYamlFile('src/data/hobbies.yaml', hobbiesFileSchema);
const gallery = parseYamlFile('src/data/gallery.yaml', galleryFileSchema);

// 2. Validate every publication YAML file
const pubDir = path.join(rootDir, 'src', 'content', 'publications');
if (!fs.existsSync(pubDir)) {
  errors.push('Missing directory: src/content/publications');
} else {
  const pubFiles = fs.readdirSync(pubDir).filter((f) => f.endsWith('.yaml') || f.endsWith('.yml'));
  for (const file of pubFiles) {
    const relPath = `src/content/publications/${file}`;
    const pub = parseYamlFile(relPath, publicationSchema);
    if (pub && !pub.draft) {
      assertPublicAssetExists(pub.links.pdf, `${relPath} (links.pdf)`);
      assertPublicAssetExists(pub.links.slides, `${relPath} (links.slides)`);
      assertPublicAssetExists(pub.links.poster, `${relPath} (links.poster)`);
    }
  }
}

// 3. Verify referenced public files exist
if (site) {
  assertPublicAssetExists(site.profile.avatar, 'src/data/site.yaml (profile.avatar)');
}
if (cv) {
  assertPublicAssetExists(cv.pdfPath, 'src/data/cv.yaml (pdfPath)');
}
if (talks) {
  for (const item of talks.items.filter((t) => !t.draft)) {
    assertPublicAssetExists(item.links.slides, `src/data/talks.yaml (${item.id}.links.slides)`);
    assertPublicAssetExists(item.links.poster, `src/data/talks.yaml (${item.id}.links.poster)`);
    assertPublicAssetExists(item.image, `src/data/talks.yaml (${item.id}.image)`);
  }
}
if (gallery) {
  for (const photo of gallery.photos.filter((p) => !p.draft)) {
    assertPublicAssetExists(photo.image, `src/data/gallery.yaml (${photo.id}.image)`);
    assertPublicAssetExists(photo.video, `src/data/gallery.yaml (${photo.id}.video)`);
  }
}

// 4. Verify generated contact & QR assets exist
assertPublicAssetExists('/contact.vcf', 'generated asset (run `npm run generate:assets`)');
assertPublicAssetExists('/qr/site-qr.svg', 'generated asset (run `npm run generate:assets`)');
assertPublicAssetExists('/qr/site-qr.png', 'generated asset (run `npm run generate:assets`)');

if (errors.length > 0) {
  console.error('\n[validate:content] Validation failed with the following issues:');
  for (const msg of errors) {
    console.error(`  - ${msg}`);
  }
  process.exit(1);
}

console.log('[validate:content] All YAML metadata files, schemas, and local assets passed validation.');
