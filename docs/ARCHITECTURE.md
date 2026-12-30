# Architecture Guide

This document describes the technical design, data flow, routing conventions, and styling architecture of the site.

## Design Principles

1. **Single Source of Truth**: Global identity, contact information, deployment URL, and feature toggles live exclusively in `src/data/site.yaml`. Both `astro.config.mjs` and `scripts/generate-assets.mjs` read from this file.
2. **Strict Separation of Data and Presentation**: Content lives in structured YAML files (`src/data/` and `src/content/publications/`). UI templates live in `src/components/`, `src/views/`, and `src/layouts/`.
3. **Compile-Time Validation**: Canonical Zod schemas live in `src/utils/schemas.mjs` and are shared between Astro's build loaders and `scripts/validate-content.mjs`.
4. **Zero Blocked External Dependencies**: Fonts are bundled locally via `@fontsource/*`, icons are inline SVG components (`src/components/Icon.astro`), and all images are stored locally under `public/images/`.

## Data Flow

```text
src/data/site.yaml ──► scripts/generate-assets.mjs ──► public/contact.vcf
                   │                               └──► public/qr/site-qr.{svg,png}
                   │                               └──► exports/qr/poster-qr-* (gitignored)
                   ├──► astro.config.mjs (site & base)
                   └──► src/utils/site.ts ──► Astro Views ──► dist/

src/content/publications/*.yaml ──► src/content.config.ts ──► Astro Content Layer ──► dist/
src/data/{talks,cv,hobbies,gallery}.yaml ──► src/utils/site.ts (Zod validated) ──► dist/
```

## Bilingual Routing Architecture

- **English (default)**: served at `/`, `/research/`, `/talks/`, `/cv/`, `/beyond/`, `/card/`.
- **Chinese**: served at `/zh/`, `/zh/research/`, `/zh/talks/`, `/zh/cv/`, `/zh/beyond/`, `/zh/card/`.
- **Thin Route Pattern**: Each file in `src/pages/` and `src/pages/zh/` is a 4-line wrapper that passes `locale="en"` or `locale="zh"` into a shared view in `src/views/`. This guarantees layout and interaction parity between languages without duplicating markup.
- **UI Copy & Helpers**: Fixed interface labels, date formatters, and locale-switching URL helpers are centralized in `src/utils/i18n.ts`.

## Visual & Styling System

All visual tokens are declared in `src/styles/global.css` using CSS custom properties:

- **Typography**: `Newsreader` (editorial serif headings), `Inter` (body copy), `JetBrains Mono` (years, dates, URLs, BibTeX), with high-quality native CJK system fallbacks for Chinese.
- **Themes**: Light theme (`:root`) and Dark theme (`[data-theme="dark"]`). A small inline script in `BaseLayout.astro` initializes `data-theme` before first paint using `localStorage` or `prefers-color-scheme` to prevent theme flicker.
- **Print Styles**: `@media print` strips header/footer/action buttons so `/cv/` prints cleanly to PDF directly from any browser.

## File Responsibility Matrix

| Path | Responsibility | Safe to Edit Manually? |
| :--- | :--- | :--- |
| `src/data/site.yaml` | Global profile, links, deployment URL, vCard fields | Yes |
| `src/content/publications/*.yaml` | Papers and research projects (one file per entry) | Yes |
| `src/data/talks.yaml` | Talks, posters, academic news, and awards | Yes |
| `src/data/cv.yaml` | Structured CV timeline and `CV.pdf` path | Yes |
| `src/data/hobbies.yaml` | Personal interest cards for `/beyond/` | Yes |
| `src/data/gallery.yaml` | Photography gallery metadata for `/beyond/` | Yes |
| `public/images/*` & `public/files/*` | Local images, avatar, and `CV.pdf` | Yes |
| `public/contact.vcf` & `public/qr/*` | Auto-generated vCard and QR codes | No (generated) |
| `src/utils/schemas.mjs` | Canonical Zod schemas for all YAML files | Only when changing schema |
| `src/styles/global.css` | Color tokens, typography, print rules | Yes |
| `dist/` & `exports/` | Build and print export outputs | No (gitignored) |
