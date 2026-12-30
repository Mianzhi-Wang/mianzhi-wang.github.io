# Content Schema Reference

Every content file in this repository is validated against the Zod schemas in `src/utils/schemas.mjs`.
Run `npm run validate:content` (or `npm run check`) after editing any YAML file to verify schema compliance and local file paths.

## Common Conventions

- **Bilingual Objects**: User-visible text fields use `{ en: "...", zh: "..." }`. Both keys are required and must be non-empty strings.
- **Dates**: Use `YYYY-MM` or `YYYY-MM-DD` strings (e.g., `"2026-12"` or `"2026-12-30"`).
- **Draft Mode**: Publications, talks, hobbies, and gallery photos accept `draft: true`. Draft items are validated for syntax/schema correctness but excluded from rendered pages.
- **Local Public Paths**: Local files referenced in YAML must start with `/` and exist inside `public/`. Example: `"/images/gallery/photo.jpg"` maps to `public/images/gallery/photo.jpg`.
- **Optional Links**: Leave unused links as `""` (empty string) to automatically hide the corresponding link button or icon.
- **Image Privacy**: Strip EXIF/GPS metadata from all images placed under `public/images/` and use coarse city- or province-level coordinates in `gallery.yaml`.

---

## 1. `src/data/site.yaml`

| Field | Type | Required | Description |
| :--- | :--- | :---: | :--- |
| `lastUpdated` | `YYYY-MM` / `YYYY-MM-DD` | Yes | Displayed unambiguously in the site footer (`Updated Dec 2026` / `更新于 2026年12月30日`) |
| `deployment.siteUrl` | URL string | Yes | Production origin without trailing slash (e.g., `https://user.github.io`) |
| `deployment.basePath` | Path string | Yes | `"/"` for user sites/custom domains, or `"/repo"` for project sites |
| `deployment.qrTargetPath` | Path string | Yes | Route encoded into QR code (default `"/"`) |
| `profile.name` | `{ en, zh }` | Yes | Full display name |
| `profile.pronunciation` | string | No | Optional pronunciation guide shown under the English name |
| `profile.shortName` | string | Yes | Short identifier name |
| `profile.role` | `{ en, zh }` | Yes | Academic role (e.g., Doctoral Researcher) |
| `profile.department` | `{ en, zh }` | Yes | Department or faculty |
| `profile.institution` | `{ en, zh }` | Yes | University or research institute |
| `profile.location` | `{ en, zh }` | Yes | City and country |
| `profile.tagline` | `{ en, zh }` | Yes | One-sentence research focus shown in Hero |
| `profile.bio` | `{ en: string[], zh: string[] }` | Yes | Paragraphs rendered in the About section |
| `profile.plainWordsNote` | `{ label, text }` | No | Optional collapsible plain-language note rendered below About |
| `profile.researchInterests` | `{ en: string[], zh: string[] }` | Yes | Research topic pills |
| `profile.avatar` | Path string | Yes | Avatar path under `public/` (also used as Open Graph `og:image`) |
| `profile.avatarAlt` | `{ en, zh }` | Yes | Accessible alt text for avatar |
| `contact.email` | Email string | Yes | Public academic email |
| `contact.office` | `{ en, zh }` | No | Optional office location |
| `contact.vcard` | Object | Yes | `firstName`, `lastName`, `organization`, `title`, optional ASCII `note` |
| `links` | Object | Yes | `googleScholar`, `orcid`, `github`, `researchGate`, `bluesky`, `linkedin`, `universityProfile`, `xTwitter` (use `""` to hide) |
| `features` | Object | Yes | Boolean toggles: `showResearch`, `showTalks`, `showCv`, `showBeyond`, `showCard` |
| `seo` | Object | Yes | `titleTemplate` (uses `{page}` placeholder) and `description` in `{ en, zh }` |

---

## 2. `src/content/publications/*.yaml`

Create one `.yaml` file per publication or open-source project (e.g., `2026-joh-nighttime-sap-flux.yaml`).

| Field | Type | Required | Description |
| :--- | :--- | :---: | :--- |
| `title` | string | Yes | Full paper or project title |
| `authors` | `string[]` | Yes | Ordered list of authors |
| `highlightAuthor` | string | Yes | Exact name string to bold/underline in `authors` |
| `venue` | `{ en, zh }` | Yes | Journal, conference, or software distribution venue |
| `year` | integer | Yes | Publication year (used for descending sort) |
| `month` | integer (1–12) | No | Secondary sort key within the same year |
| `type` | enum | Yes | `"journal"` \| `"conference"` \| `"project"` |
| `selected` | boolean | No | If `true`, appears in Homepage Selected Research |
| `status` | `{ en, zh }` | No | Optional badge (e.g., First Author, Submitted to CRAN) |
| `summary` | `{ en, zh }` | Yes | 1–2 sentence takeaway |
| `tags` | `string[]` | No | Topical keywords |
| `links` | Object | No | `pdf`, `doi`, `code`, `slides`, `poster`, `project` (URLs or `/files/...` paths) |
| `bibtex` | string | No | Raw BibTeX block enabling the expandable copy widget |
| `draft` | boolean | No | Default `false`; set `true` to hide from build |

---

## 3. `src/data/talks.yaml`

Top-level key: `items` (array of talk/news entries, auto-sorted descending by `date`).

| Field | Type | Required | Description |
| :--- | :--- | :---: | :--- |
| `id` | string | Yes | Unique slug identifier |
| `date` | `YYYY-MM` or `YYYY-MM-DD` | Yes | Event or announcement date |
| `kind` | enum | Yes | `"talk"` \| `"poster"` \| `"news"` \| `"award"` |
| `title` | `{ en, zh }` | Yes | Entry headline |
| `event` | `{ en, zh }` | Yes | Conference, symposium, or venue name |
| `location` | `{ en, zh }` | No | City/country or `"Online"` |
| `summary` | `{ en, zh }` | No | Brief description (shown on `/talks/`) |
| `links` | Object | No | `slides`, `poster`, `video`, `details` |
| `image` | Path string | No | Optional photo under `/images/talks/` (shown as clickable lightbox thumbnail on `/talks/`, hidden on homepage) |
| `imageAlt` | `{ en, zh }` | No | Accessible alt text for `image` |
| `featured` | boolean | No | Default `true`; up to 4 featured items show on Homepage |
| `draft` | boolean | No | Default `false` |

---

## 4. `src/data/cv.yaml`

Note: Peer-reviewed publications and open-source software on `/cv/` are automatically synced from `src/content/publications/*.yaml`.

| Field | Type | Required | Description |
| :--- | :--- | :---: | :--- |
| `pdfPath` | Path string | Yes | Path to downloadable PDF under `public/` (default `"/files/CV.pdf"`) |
| `lastUpdated` | `YYYY-MM` / `YYYY-MM-DD` | Yes | Displayed in CV header |
| `education` | Timeline array | Yes | `period`, `title`, `organization`, optional `location`, optional `details: { en[], zh[] }` |
| `experience` | Timeline array | No | Same structure as `education` |
| `awards` | Array | No | `year`, `title: { en, zh }`, `issuer: { en, zh }` |
| `service` | Array | No | `period: { en, zh }`, `role: { en, zh }`, `venue: { en, zh }` |
| `patents` | Array | No | `year`, `number`, `title: { en, zh }`, `authors` |
| `skills` | Array | No | `category: { en, zh }`, `items: { en[], zh[] }` |

---

## 5. `src/data/hobbies.yaml`

- `intro`: `{ en, zh }` introductory paragraph for `/beyond/`.
- `items[]`: `id`, `icon` (`camera` | `book` | `compass` | `music` | `coffee` | `mountain` | `sparkles` | `waves`), `title`, `description`, optional `tags: { en[], zh[] }`, `draft`.

---

## 6. `src/data/gallery.yaml`

- `intro`: `{ en, zh }` introductory line for the photography showcase (`A Few Frames` / `几帧光影`).
- `photos[]`:
  - `id`: unique slug
  - `image`: static cover image path under `/images/gallery/` (EXIF/GPS stripped)
  - `video` *(optional)*: compressed muted MP4 path under `/images/gallery/` for `LIVE` motion photos (loaded only when opening lightbox)
  - `alt`, `caption`, `location`: `{ en, zh }`
  - `date`: `YYYY-MM` or `YYYY-MM-DD`
  - `coords` *(optional)*: `[latitude, longitude]` coarse city/province coordinates plotted on the self-hosted offline SVG footprint map
  - `draft`: optional boolean (default `false`)
