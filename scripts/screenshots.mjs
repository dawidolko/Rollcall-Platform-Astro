/*
 * Takes full-page screenshots of the built site (dist/) with Playwright: every main page in
 * desktop and mobile widths and in light and dark themes. Usage:
 * node scripts/screenshots.mjs <output-dir> [--readme]
 */
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { startStaticServer } from '../tests/lib/static-server.mjs';

const outDir = resolve(process.argv[2] ?? 'docs/readme');
const readmeOnly = process.argv.includes('--readme');
mkdirSync(outDir, { recursive: true });

const PAGES = [
  ['home', '/pl/'],
  ['home-en', '/en/'],
  ['sejm', '/pl/sejm/'],
  ['sejm-votes', '/pl/sejm/votes/'],
  ['sejm-vote', '/pl/sejm/votes/69-1/'],
  ['mp', '/pl/sejm/mp/'],
  ['europarl', '/pl/europarl/'],
  ['europarl-votes', '/pl/europarl/votes/'],
  ['about', '/pl/about/'],
  ['sources', '/pl/sources/'],
  ['accessibility', '/pl/accessibility/'],
];

const { server, baseUrl } = await startStaticServer();
const browser = await chromium.launch();
try {
  const first = await browser.newPage();
  await first.goto(`${baseUrl}/pl/sejm/`, { waitUntil: 'networkidle' });
  const mpHref = await first.locator('tbody a').first().getAttribute('href');
  await first.goto(`${baseUrl}/pl/sejm/votes/`, { waitUntil: 'networkidle' });
  const voteHref = await first.locator('.vote-item a').first().getAttribute('href');
  const resolved = PAGES.map(([name, path]) => [
    name,
    name === 'mp' ? mpHref : name === 'sejm-vote' ? voteHref : path,
  ]);

  const combos = readmeOnly
    ? [
        ['desktop', 1280, 900, 'light'],
        ['desktop', 1280, 900, 'dark'],
        ['mobile', 390, 844, 'light'],
      ]
    : [
        ['desktop', 1440, 900, 'light'],
        ['desktop', 1440, 900, 'dark'],
        ['mobile', 390, 844, 'light'],
        ['mobile', 390, 844, 'dark'],
      ];
  for (const [label, width, height, theme] of combos) {
    const context = await browser.newContext({ viewport: { width, height }, colorScheme: theme });
    const page = await context.newPage();
    for (const [name, path] of resolved) {
      if (readmeOnly && !['home', 'sejm', 'sejm-vote'].includes(name)) continue;
      await page.goto(`${baseUrl}${path}`, { waitUntil: 'networkidle' });
      await page.evaluate(() => {
        for (const el of document.querySelectorAll('[data-reveal]')) el.classList.add('is-visible');
      });
      await page.waitForTimeout(250);
      await page.screenshot({ path: `${outDir}/${name}-${label}-${theme}.png`, fullPage: true });
    }
    await context.close();
  }
  console.log(`Screenshots written to ${outDir}`);
} finally {
  await browser.close();
  server.close();
}
