/**
 * Astro configuration — reads deployment URL and base path from `src/data/site.yaml`
 * so changing domain, repository name, or hosting provider only requires editing one file.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import YAML from 'yaml';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const siteYamlPath = path.join(rootDir, 'src', 'data', 'site.yaml');
const siteConfig = YAML.parse(fs.readFileSync(siteYamlPath, 'utf8'));

const siteUrl = (siteConfig?.deployment?.siteUrl || 'https://example.github.io').replace(/\/+$/, '');
const rawBase = siteConfig?.deployment?.basePath || '/';
const basePath = rawBase === '/' ? '/' : `/${rawBase.replace(/^\/+|\/+$/g, '')}`;

export default defineConfig({
  site: siteUrl,
  base: basePath,
  output: 'static',
  trailingSlash: 'always',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'zh'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
