/*
 * End-to-end Playwright and axe-core WCAG 2.2 AA suite against the built dist/ output.
 * Covers axe on every page type in both themes and languages, overflow at six widths,
 * Content-Security-Policy violations, pagination state in the URL, the mobile menu, the
 * section sidebar scroll-spy, reduced motion, on-demand ballots and an internal link crawl.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { chromium } from 'playwright';
import { startStaticServer } from './lib/static-server.mjs';

const WIDTHS = [320, 360, 390, 768, 1024, 1440];

async function axeViolations(page) {
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .exclude('#a11y-panel, .a11y-toggle-btn')
    .analyze();
  return result.violations;
}

async function setTheme(page, theme) {
  await page.evaluate((value) => document.documentElement.setAttribute('data-theme', value), theme);
}

async function revealAll(page) {
  await page.evaluate(() => {
    for (const el of document.querySelectorAll('[data-reveal]')) el.classList.add('is-visible');
  });
  await page.waitForTimeout(450);
}

async function run() {
  const { server, baseUrl } = await startStaticServer();
  const browser = await chromium.launch();
  const failures = [];
  const check = (condition, message) => {
    if (!condition) failures.push(message);
  };

  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await context.newPage();
    const cspErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error' || /Content Security Policy/i.test(msg.text())) {
        cspErrors.push(`${page.url()} ${msg.text()}`);
      }
    });
    page.on('pageerror', (error) => cspErrors.push(`${page.url()} ${error.message}`));

    await page.goto(`${baseUrl}/pl/sejm/`, { waitUntil: 'networkidle' });
    const mpPath = await page.locator('tbody a').first().getAttribute('href');
    await page.goto(`${baseUrl}/pl/sejm/votes/`, { waitUntil: 'networkidle' });
    const sejmVotePath = await page.locator('.vote-item a').first().getAttribute('href');
    await page.goto(`${baseUrl}/pl/europarl/`, { waitUntil: 'networkidle' });
    const mepPath = await page.locator('tbody a').first().getAttribute('href');
    await page.goto(`${baseUrl}/pl/europarl/votes/`, { waitUntil: 'networkidle' });
    const epVotePath = await page.locator('.vote-item a').first().getAttribute('href');

    const pages = [
      '/pl/',
      '/en/',
      '/pl/sejm/',
      '/en/sejm/',
      '/pl/sejm/votes/',
      '/pl/europarl/',
      '/pl/europarl/votes/',
      '/pl/about/',
      '/en/about/',
      '/pl/sources/',
      '/pl/accessibility/',
      mpPath,
      sejmVotePath,
      mepPath,
      epVotePath,
    ];

    for (const path of pages) {
      await page.goto(`${baseUrl}${path}`, { waitUntil: 'networkidle' });
      check((await page.locator('h1').count()) === 1, `single h1 on ${path}`);
      check((await page.locator('main').count()) === 1, `single main on ${path}`);
      for (const theme of ['light', 'dark']) {
        await setTheme(page, theme);
        await revealAll(page);
        const violations = await axeViolations(page);
        check(
          violations.length === 0,
          `axe ${path} (${theme}): ${JSON.stringify(violations.map((v) => [v.id, v.nodes.slice(0, 3).map((n) => n.target)]))}`,
        );
      }
    }

    await page.goto(`${baseUrl}/pl/sejm/?size=10&page=3&q=a`, { waitUntil: 'networkidle' });
    check((await page.locator('tbody tr').count()) === 10, 'page size 10 from URL');
    check(
      (await page.locator('.pager-btn[aria-current="page"]').innerText()) === '3',
      'page 3 from URL',
    );
    await page.click('button:has-text("Następna")');
    check(page.url().includes('page=4'), 'next page updates URL');
    await page.fill('#member-search', 'Adamczyk');
    check((await page.locator('tbody tr').count()) >= 1, 'search finds Adamczyk');
    check(!page.url().includes('page='), 'search resets page');

    await page.goto(`${baseUrl}${sejmVotePath}`, { waitUntil: 'networkidle' });
    await page.click('button:has-text("Wczytaj")');
    await page.waitForSelector('#ballot-filter', { timeout: 10_000 });
    check((await page.locator('tbody tr').count()) >= 20, 'ballot rows load');
    check((await page.locator('.pager-nav').count()) === 1, 'ballots paginated');

    await page.goto(`${baseUrl}/pl/about/`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.getElementById('method').scrollIntoView());
    await page.waitForTimeout(600);
    const current = await page
      .locator('[data-toc-link][aria-current="location"]')
      .first()
      .getAttribute('href');
    check(current !== null, 'scroll-spy marks a section');

    const mobile = await browser.newContext({ viewport: { width: 390, height: 800 } });
    const mpage = await mobile.newPage();
    await mpage.goto(`${baseUrl}/pl/`, { waitUntil: 'networkidle' });
    await mpage.click('#mobile-menu-toggle');
    check(await mpage.locator('#mobile-nav').isVisible(), 'drawer opens');
    check(
      (await mpage.getAttribute('#mobile-menu-toggle', 'aria-expanded')) === 'true',
      'aria-expanded true',
    );
    await mpage.keyboard.press('Escape');
    check(!(await mpage.locator('#mobile-nav').isVisible()), 'Escape closes drawer');
    check(
      (await mpage.evaluate(() => document.activeElement?.id)) === 'mobile-menu-toggle',
      'focus returns to toggle',
    );

    const reduced = await browser.newContext({
      reducedMotion: 'reduce',
      viewport: { width: 1280, height: 900 },
    });
    const rpage = await reduced.newPage();
    await rpage.goto(`${baseUrl}/pl/`, { waitUntil: 'networkidle' });
    const opacity = await rpage.evaluate(
      () => getComputedStyle(document.querySelector('[data-reveal]')).opacity,
    );
    check(opacity === '1', 'reduced motion shows reveal content immediately');

    for (const width of WIDTHS) {
      const ctx = await browser.newContext({ viewport: { width, height: 800 } });
      const p = await ctx.newPage();
      for (const path of [
        '/pl/',
        '/pl/sejm/',
        '/pl/sejm/votes/',
        mpPath,
        sejmVotePath,
        '/pl/sources/',
      ]) {
        for (const theme of ['light', 'dark']) {
          await p.goto(`${baseUrl}${path}`, { waitUntil: 'networkidle' });
          await setTheme(p, theme);
          await revealAll(p);
          const result = await p.evaluate(() => {
            const out = [];
            const vw = window.innerWidth;
            if (document.documentElement.scrollWidth > vw) out.push('scrollWidth');
            for (const el of document.querySelectorAll('*')) {
              const position = getComputedStyle(el).position;
              if (position !== 'absolute' && position !== 'fixed') continue;
              if (el.closest('.skip-link, #a11y-panel, .a11y-toggle-btn, .hero-photo')) continue;
              const box = el.getBoundingClientRect();
              if (box.width === 0 || box.height === 0) continue;
              if (box.right > vw + 1 || box.left < -1) out.push(`${el.tagName}.${el.className}`);
            }
            return out;
          });
          check(result.length === 0, `overflow ${path} @${width} ${theme}: ${result.join(', ')}`);
        }
      }
      await ctx.close();
    }

    const html = readFileSync('dist/pl/index.html', 'utf8');
    check(html.includes('Content-Security-Policy'), 'CSP meta present');
    check(!/unsafe-eval/.test(html), 'no unsafe-eval');
    check(
      !/innerHTML/.test(readFileSync('src/scripts/shell.ts', 'utf8')),
      'no innerHTML in shell script',
    );
    check(cspErrors.length === 0, `console or CSP errors: ${cspErrors.slice(0, 5).join(' | ')}`);

    const visited = new Set();
    const queue = ['/pl/', '/en/'];
    while (queue.length > 0 && visited.size < 80) {
      const path = queue.shift();
      if (visited.has(path)) continue;
      visited.add(path);
      const response = await page.goto(`${baseUrl}${path}`, { waitUntil: 'domcontentloaded' });
      check(response?.status() === 200, `crawl 200 for ${path}`);
      const hrefs = await page.$$eval('a[href^="/"]', (links) =>
        links.map((l) => l.getAttribute('href')),
      );
      for (const href of hrefs) {
        const clean = href.split('#')[0].split('?')[0];
        if (clean && !visited.has(clean) && !/\.(png|svg|json|xml|txt|webmanifest)$/.test(clean))
          queue.push(clean);
      }
    }
    await page.goto(`${baseUrl}/pl/`, { waitUntil: 'domcontentloaded' });
    const alternates = await page.$$eval('link[rel="alternate"]', (l) =>
      l.map((x) => x.getAttribute('href')),
    );
    check(
      alternates.some((h) => h.endsWith('/en/')),
      'hreflang en alternate on /pl/',
    );
  } finally {
    await browser.close();
    server.close();
  }

  if (failures.length > 0) {
    console.error(`${failures.length} failure(s):\n- ${failures.join('\n- ')}`);
    process.exit(1);
  }
  assert.ok(true);
  console.log('Playwright + axe WCAG 2.2 AA suite passed.');
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
