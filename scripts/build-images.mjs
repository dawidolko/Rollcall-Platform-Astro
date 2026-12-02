/*
 * Builds the responsive hero photographs (AVIF, WebP, JPEG at three widths), the 1200x630
 * Open Graph image, the PNG favicons and the credits.json file. The Sejm chamber photograph
 * (public domain) drives the home hero, the Open Graph image and the icons; the European
 * Parliament chamber photograph (CC BY, (c) European Union, source: EP) drives the hero of
 * the European Parliament pages.
 * Usage: node scripts/build-images.mjs <sejm-original.jpg> [<europarl-original.jpg>]
 *        node scripts/build-images.mjs --europarl-only <europarl-original.jpg>
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';

const europarlOnly = process.argv[2] === '--europarl-only';
const source = europarlOnly ? null : process.argv[2];
const europarlSource = europarlOnly ? process.argv[3] : process.argv[3];
if (!source && !europarlSource) {
  console.error(
    'Usage: node scripts/build-images.mjs <sejm-original.jpg> [<europarl-original.jpg>]',
  );
  process.exit(1);
}

const outDir = resolve('public/images');
mkdirSync(outDir, { recursive: true });

const WIDTHS = [640, 1024, 1600];

async function buildResponsive(input, name) {
  for (const width of WIDTHS) {
    const base = sharp(input).resize({ width, withoutEnlargement: true });
    await base.clone().avif({ quality: 50, effort: 6 }).toFile(`${outDir}/${name}-${width}.avif`);
    await base.clone().webp({ quality: 68, effort: 6 }).toFile(`${outDir}/${name}-${width}.webp`);
    await base
      .clone()
      .jpeg({ quality: 70, mozjpeg: true })
      .toFile(`${outDir}/${name}-${width}.jpg`);
  }
}

if (europarlSource) await buildResponsive(europarlSource, 'europarl-hall');
if (europarlOnly) {
  console.log('European Parliament hero images written.');
  process.exit(0);
}
await buildResponsive(source, 'sejm-hall');

const ogOverlay = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#0f1b2d" stop-opacity="0.94"/>
        <stop offset="0.62" stop-color="#0f1b2d" stop-opacity="0.78"/>
        <stop offset="1" stop-color="#0f1b2d" stop-opacity="0.35"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="630" fill="url(#g)"/>
    <rect x="72" y="150" width="64" height="6" fill="#e8d9a8"/>
    <text x="72" y="250" font-family="Georgia, serif" font-size="104" font-weight="700" fill="#ffffff">Rollcall</text>
    <text x="72" y="330" font-family="Georgia, serif" font-size="40" fill="#f3efe2">How your representatives</text>
    <text x="72" y="382" font-family="Georgia, serif" font-size="40" fill="#f3efe2">actually vote</text>
    <text x="72" y="500" font-family="Helvetica, Arial, sans-serif" font-size="26" fill="#d5dbe6">Sejm and European Parliament roll-call records</text>
    <text x="72" y="545" font-family="Helvetica, Arial, sans-serif" font-size="26" fill="#d5dbe6">No scores. No rankings. rollcall.dawidolko.pl</text>
  </svg>`,
);

await sharp(source)
  .resize(1200, 630, { fit: 'cover', position: 'centre' })
  .composite([{ input: ogOverlay }])
  .png({ compressionLevel: 9, palette: true })
  .toFile(resolve('public/og-default.png'));

const icon = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
    <rect width="512" height="512" rx="96" fill="#223854"/>
    <path d="M96 392h320M136 392V232M216 392V232M296 392V232M376 392V232M96 232h320L256 120z" fill="none" stroke="#f3efe2" stroke-width="28" stroke-linejoin="round" stroke-linecap="round"/>
  </svg>`,
);
await sharp(icon).resize(192, 192).png().toFile(resolve('public/icon-192.png'));
await sharp(icon).resize(512, 512).png().toFile(resolve('public/icon-512.png'));
await sharp(icon).resize(180, 180).png().toFile(resolve('public/apple-touch-icon.png'));

const credits = [
  {
    id: 'sejm-hall',
    title: 'Sala posiedzeń plenarnych Sejmu',
    author: 'Piotr Waglowski (VaGla)',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:100B7152_sala_posiedzen_plenarnych_sejm.jpg',
    license: 'Public domain',
    licenseUrl: 'https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain',
    usedFor: 'Home page hero, Open Graph image',
  },
  {
    id: 'europarl-hall',
    title: 'European Parliament hemicycle',
    author: 'European Parliament (Laia Ros), © European Union 2023, source: EP',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:European_Parliament_hemicycle.jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    usedFor: 'European Parliament pages hero',
  },
];
writeFileSync(resolve('public/credits.json'), `${JSON.stringify(credits, null, 2)}\n`, 'utf8');
console.log('Images, icons and credits.json written.');
