# Academic Personal Website

A fast, self-hosted, bilingual (English / Chinese) static academic homepage built with [Astro](https://astro.build/), TypeScript, and Tailwind CSS.

## Key Features

- **Structured Metadata & Schema Validation**: All site settings, publications, talks, CV entries, hobbies, and gallery photos are stored in documented YAML files and validated with Zod schemas before every build.
- **Native Bilingual Routing**: Default English pages at `/` and Chinese pages at `/zh/`, sharing unified view components so layouts stay consistent across languages.
- **Mobile-First QR Experience & `/card`**: Homepage hero offers one-tap email copy, downloadable vCard 3.0 (`contact.vcf`), and external academic profiles. Includes a dedicated single-screen `/card/` digital card for in-person scanning.
- **Automated QR & vCard Generation**: Running `npm run generate:assets` reads `src/data/site.yaml` and regenerates web QR codes (`public/qr/`), vCard (`public/contact.vcf`), and high-resolution print/slide QR exports (`exports/qr/`).
- **Zero External CDNs**: All fonts (`@fontsource`) and icons are bundled locally for reliable fast loading worldwide.
- **Zero Vendor Lock-in**: Builds into pure static files in `dist/`. Configured for GitHub Pages via GitHub Actions, with a 5-minute migration path to Cloudflare Pages or a custom domain.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Generate vCard & QR assets and start local dev server
npm run dev

# 3. Validate all YAML schemas, asset paths, and TypeScript types
npm run check

# 4. Build production static site into dist/
npm run build

# 5. Preview the production build locally
npm run preview
```

## Directory Structure

```text
.
├── .github/workflows/deploy.yml   # GitHub Actions CI/CD pipeline for GitHub Pages
├── docs/
│   ├── ARCHITECTURE.md            # System architecture, routing, and design tokens
│   ├── CONTENT_SCHEMA.md          # Complete field-by-field YAML metadata reference
│   └── WORKFLOWS.md               # Step-by-step SOPs for content updates & hosting
├── public/
│   ├── files/CV.pdf               # Downloadable PDF resume
│   ├── images/                    # Local avatar and photography gallery images
│   ├── qr/                        # Auto-generated QR codes for /card
│   └── contact.vcf                # Auto-generated vCard 3.0 file
├── scripts/
│   ├── generate-assets.mjs        # Generates contact.vcf and web + print QR codes
│   └── validate-content.mjs       # Validates YAML schemas and verifies asset paths
├── src/
│   ├── components/                # Reusable Astro UI components
│   ├── content/publications/      # One YAML file per paper or research project
│   ├── data/                      # site.yaml, talks.yaml, cv.yaml, hobbies.yaml, gallery.yaml
│   ├── layouts/BaseLayout.astro   # Shared HTML shell, theme switcher, SEO & header/footer
│   ├── pages/                     # Thin EN (root) and ZH (/zh/) route wrappers
│   ├── styles/global.css          # Editorial typography, color tokens, print rules
│   ├── utils/                     # Shared Zod schemas, i18n dictionary, data loaders
│   └── views/                     # Shared page view implementations
├── astro.config.mjs               # Reads siteUrl/basePath dynamically from site.yaml
└── package.json
```

## Documentation

- [Architecture Guide](docs/ARCHITECTURE.md)
- [Content Schema Reference](docs/CONTENT_SCHEMA.md)
- [Maintenance & Deployment Workflows](docs/WORKFLOWS.md)
