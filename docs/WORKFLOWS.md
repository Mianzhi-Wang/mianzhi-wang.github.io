# Maintenance & Deployment Workflows

Standard operating procedures (SOPs) for updating content, exporting print-ready QR codes, deploying to GitHub Pages, and migrating hosting providers.

---

## 1. Common Content Updates

### Add a Publication or Project
1. Create a new YAML file in `src/content/publications/` (e.g., `2027-icml-calibration.yaml`), copying the structure of `example-paper-1.yaml`.
2. If hosting a local PDF/slides/poster, place the file in `public/files/` and reference it as `"/files/your-file.pdf"`.
3. Fill both `en` and `zh` fields (`venue`, `summary`, optional `status`).
4. Run `npm run check && npm run build` to verify.

### Update CV
1. Replace `public/files/CV.pdf` with your latest compiled PDF.
2. Update `lastUpdated` and timeline entries in `src/data/cv.yaml`.
3. Run `npm run check`.

### Add Photos to the Beyond Gallery
1. Save web-sized images (recommended long edge 1400–2000px, JPG or WebP, < 500 KB each) into `public/images/gallery/`.
2. Add an entry to `src/data/gallery.yaml` referencing `"/images/gallery/<filename>"` with bilingual `alt`, `caption`, and `location`.
3. Run `npm run check`.

### Update Profile, Links, or Contact Info
1. Edit `src/data/site.yaml`.
2. Run `npm run generate:assets` to refresh `public/contact.vcf` and all QR codes.
3. Run `npm run check && npm run build`.

---

## 2. Export QR Codes for Slides & Posters

Whenever `deployment.siteUrl`, `deployment.basePath`, or `deployment.qrTargetPath` changes in `src/data/site.yaml`:

```bash
npm run generate:assets
```

Generated files:
- `public/qr/site-qr.svg` & `public/qr/site-qr.png` — used automatically by `/card/`.
- `exports/qr/poster-qr-light.svg` — vector QR code ideal for LaTeX Beamer, Illustrator, or conference posters (scales infinitely with zero blur).
- `exports/qr/poster-qr-white.png` — 1024px high-resolution PNG with solid white border (safest for dark or patterned slides).
- `exports/qr/poster-qr-transparent.png` — 1024px transparent-background PNG for clean light slide decks.

*(The `exports/` directory is gitignored so large print exports do not clutter Git history.)*

---

## 3. Initial Deployment to GitHub Pages (Private Repo via GitHub Education)

1. Create a **Private** repository on GitHub (recommended name: `<your-username>.github.io` so the URL is `https://<your-username>.github.io` and `basePath` stays `"/"`).
2. Update `deployment.siteUrl` in `src/data/site.yaml` to match your repository URL, then run `npm run generate:assets`.
3. Commit and push to `main`:
   ```bash
   git init -b main
   git add .
   git commit -m "Initial academic website"
   git remote add origin https://github.com/<your-username>/<your-username>.github.io.git
   git push -u origin main
   ```
4. In GitHub, open **Settings → Pages → Build and deployment**:
   - Set **Source** to **GitHub Actions**.
5. The `.github/workflows/deploy.yml` workflow will automatically build, validate, and publish your site.

---

## 4. Future Hosting Flexibility (Zero Lock-in)

### Option A: Bind a Custom Domain on GitHub Pages
1. Purchase a domain (e.g., `yourname.org`) and configure DNS `A` / `CNAME` records per GitHub Pages documentation.
2. Add `public/CNAME` containing a single line with your custom domain (e.g., `yourname.org`).
3. Update `deployment.siteUrl` in `src/data/site.yaml` to `"https://yourname.org"` and `basePath` to `"/"`.
4. Run `npm run generate:assets`, commit, and push. GitHub Pages will automatically redirect the old `*.github.io` URL to your new custom domain so previously printed QR codes keep working.

### Option B: Migrate to Cloudflare Pages (Free Support for Private Repos Forever)
If GitHub Education expires after graduation and you wish to keep the repository **Private** at zero cost:
1. Sign in to Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Select your private GitHub repository.
3. Configure build settings:
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Node version** (Environment variable): `NODE_VERSION = 22`
4. Update `deployment.siteUrl` in `src/data/site.yaml` to your Cloudflare Pages URL or custom domain, run `npm run generate:assets`, and push.
