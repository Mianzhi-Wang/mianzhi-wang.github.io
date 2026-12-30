/**
 * Asset Generator — Single-Source QR Codes & vCard 3.0
 *
 * Reads `src/data/site.yaml` and deterministically generates:
 *   1. `public/contact.vcf`                  — Downloadable vCard 3.0 contact file
 *   2. `public/qr/site-qr.svg`               — Vector QR code for `/card`
 *   3. `public/qr/site-qr.png`               — Raster QR code for `/card` fallback
 *   4. `exports/qr/poster-qr-light.svg`      — Print-ready vector QR (local-only, gitignored)
 *   5. `exports/qr/poster-qr-white.png`      — 1024px white-background QR for slides/posters
 *   6. `exports/qr/poster-qr-transparent.png`— 1024px transparent QR for light slides/posters
 *
 * Run via: `npm run generate:assets` (also runs automatically before `dev` and `build`).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';
import YAML from 'yaml';
import { siteConfigSchema } from '../src/utils/schemas.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const siteYamlPath = path.join(rootDir, 'src', 'data', 'site.yaml');

/** Escape special characters in vCard 3.0 text values (RFC 2426). */
function escapeVcard(value = '') {
  return String(value)
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

/** Build the canonical target URL encoded into QR codes and vCard. */
function resolveTargetUrl(deployment) {
  const origin = deployment.siteUrl.replace(/\/+$/, '');
  const base =
    deployment.basePath === '/' ? '' : `/${deployment.basePath.replace(/^\/+|\/+$/g, '')}`;
  const targetPath =
    deployment.qrTargetPath === '/'
      ? '/'
      : `/${deployment.qrTargetPath.replace(/^\/+|\/+$/g, '')}/`;
  return `${origin}${base}${targetPath}`;
}

async function main() {
  const rawYaml = fs.readFileSync(siteYamlPath, 'utf8');
  const parsed = siteConfigSchema.parse(YAML.parse(rawYaml));
  const targetUrl = resolveTargetUrl(parsed.deployment);

  const publicQrDir = path.join(rootDir, 'public', 'qr');
  const exportQrDir = path.join(rootDir, 'exports', 'qr');
  fs.mkdirSync(publicQrDir, { recursive: true });
  fs.mkdirSync(exportQrDir, { recursive: true });

  // 1. Generate vCard 3.0 (CRLF line endings for iOS / Android / macOS / Outlook compatibility)
  const { vcard, email } = parsed.contact;
  const fullName = `${vcard.firstName} ${vcard.lastName}`.trim();
  const vcardLines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${escapeVcard(vcard.lastName)};${escapeVcard(vcard.firstName)};;;`,
    `FN:${escapeVcard(fullName)}`,
    `ORG:${escapeVcard(vcard.organization)}`,
    `TITLE:${escapeVcard(vcard.title)}`,
    `EMAIL;TYPE=INTERNET,WORK:${escapeVcard(email)}`,
    `URL:${escapeVcard(targetUrl)}`,
  ];
  if (vcard.note) {
    vcardLines.push(`NOTE:${escapeVcard(vcard.note)}`);
  }
  vcardLines.push('END:VCARD', '');

  const vcardPath = path.join(rootDir, 'public', 'contact.vcf');
  fs.writeFileSync(vcardPath, vcardLines.join('\r\n'), 'utf8');

  // 2. Generate crisp high-error-correction QR codes (level 'H' tolerates up to 30% occlusion)
  const svgMarkup = await QRCode.toString(targetUrl, {
    type: 'svg',
    errorCorrectionLevel: 'H',
    margin: 2,
    color: {
      dark: '#1C1917',
      light: '#FFFFFF',
    },
  });

  fs.writeFileSync(path.join(publicQrDir, 'site-qr.svg'), svgMarkup, 'utf8');
  fs.writeFileSync(path.join(exportQrDir, 'poster-qr-light.svg'), svgMarkup, 'utf8');

  await QRCode.toFile(path.join(publicQrDir, 'site-qr.png'), targetUrl, {
    errorCorrectionLevel: 'H',
    width: 640,
    margin: 2,
    color: {
      dark: '#1C1917',
      light: '#FFFFFF',
    },
  });

  await QRCode.toFile(path.join(exportQrDir, 'poster-qr-white.png'), targetUrl, {
    errorCorrectionLevel: 'H',
    width: 1024,
    margin: 3,
    color: {
      dark: '#1C1917',
      light: '#FFFFFF',
    },
  });

  await QRCode.toFile(path.join(exportQrDir, 'poster-qr-transparent.png'), targetUrl, {
    errorCorrectionLevel: 'H',
    width: 1024,
    margin: 2,
    color: {
      dark: '#1C1917',
      light: '#00000000',
    },
  });

  console.log(`[generate:assets] Target URL: ${targetUrl}`);
  console.log(`[generate:assets] Generated public/contact.vcf, public/qr/site-qr.{svg,png}, and exports/qr/*`);
}

main().catch((err) => {
  console.error('[generate:assets] Failed:', err);
  process.exit(1);
});
