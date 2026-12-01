/*
 * End-to-end Playwright and axe-core WCAG 2.2 AA test suite against the built dist/ output.
 * Verifies core user flows, light and dark themes, 360px mobile layout without overflow,
 * interactive Vue filtering, on-demand ballot loading, and zero axe accessibility violations.
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { chromium } from 'playwright';

const DIST_DIR = resolve('dist');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

if (!existsSync(DIST_DIR)) {
  throw new Error('dist/ directory is missing. Run npm run build before npm run test:e2e.');
}

function startStaticServer() {
  const server = createServer((req, res) => {
    const rawPath = (req.url || '/').split('?')[0];
    const safePath = normalize(decodeURIComponent(rawPath)).replace(/^(\.\.[/\\])+/, '');
    let filePath = join(DIST_DIR, safePath);
    if (existsSync(filePath) && statSync(filePath).isDirectory()) {
      filePath = join(filePath, 'index.html');
    }
    if (!existsSync(filePath) || !statSync(filePath).isFile()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const type = MIME[extname(filePath)] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type });
    res.end(readFileSync(filePath));
  });
  return new Promise((resolvePromise) => {
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      resolvePromise({ server, baseUrl: `http://127.0.0.1:${address.port}` });
    });
  });
}

async function assertZeroAxeViolations(page, label) {
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .exclude('#a11y-panel, .a11y-toggle-btn')
    .analyze();
  assert.equal(
    result.violations.length,
    0,
    `Axe WCAG violations on ${label}: ${JSON.stringify(result.violations, null, 2)}`,
  );
}

async function run() {
  const { server, baseUrl } = await startStaticServer();
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await context.newPage();

    for (const path of ['/pl/', '/en/', '/pl/sejm/', '/pl/europarl/', '/pl/sejm/votes/']) {
      await page.goto(`${baseUrl}${path}`, { waitUntil: 'networkidle' });
      assert.equal(await page.locator('h1').count(), 1, `Expected single h1 on ${path}`);
      await assertZeroAxeViolations(page, `${path} (light)`);
    }

    await page.goto(`${baseUrl}/pl/`, { waitUntil: 'networkidle' });
    await page.click('#theme-toggle');
    const theme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    assert.equal(theme, 'dark');
    await assertZeroAxeViolations(page, '/pl/ (dark)');

    await page.goto(`${baseUrl}/pl/sejm/`, { waitUntil: 'networkidle' });
    await page.fill('#member-search', 'Adamczyk');
    const rowCount = await page.locator('tbody tr').count();
    assert.ok(rowCount >= 1, 'Expected search for Adamczyk to match at least one MP');

    await page.goto(`${baseUrl}/pl/sejm/votes/`, { waitUntil: 'networkidle' });
    const firstVoteHref = await page.locator('.vote-item-title a').first().getAttribute('href');
    assert.ok(firstVoteHref, 'Expected at least one Sejm vote link');
    await page.goto(`${baseUrl}${firstVoteHref}`, { waitUntil: 'networkidle' });
    await page.click('button:has-text("Wczytaj listę imienną")');
    await page.waitForSelector('#ballot-filter', { timeout: 10_000 });
    assert.ok((await page.locator('tbody tr').count()) > 5);

    const mobilePage = await browser.newPage({ viewport: { width: 360, height: 800 } });
    await mobilePage.goto(`${baseUrl}/pl/`, { waitUntil: 'networkidle' });
    const overflow = await mobilePage.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    assert.ok(overflow <= 2, `Unexpected horizontal overflow at 360px: ${overflow}px`);

    console.log('Playwright + axe WCAG 2.2 AA suite passed (light, dark, flows, 360px).');
  } finally {
    await browser.close();
    server.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
