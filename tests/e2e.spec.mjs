/*
 * End-to-end Playwright and axe-core WCAG 2.2 AA suite against the built dist/ output.
 * Covers axe on every page type in both themes and languages and with a select list open,
 * overflow at six widths, Content-Security-Policy violations, search, filters and pagination
 * with their state in the URL, keyboard use of the select and the segmented choice, the
 * ballots, the search on the home page, the mobile menu, the floating buttons on a phone, the
 * section sidebar scroll-spy, reduced motion and an internal link crawl. Clicks that change the
 * page run with reduced motion, because the headless browser reports each animated page change
 * on localhost as an error of its own.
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
  await page.waitForTimeout(450);
}

async function faded(page) {
  return page.evaluate(() =>
    [...document.querySelectorAll('main > *, main section, main article, main li, main tr')]
      .filter((el) => Number(getComputedStyle(el).opacity) < 1)
      .map((el) => el.className || el.tagName),
  );
}

async function openMenu(page, id) {
  await page.click(`#${id}`);
  await page.waitForSelector('[role="listbox"]');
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
        check((await faded(page)).length === 0, `nothing on ${path} waits to fade in`);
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

    await page.fill('#member-search', 'krakow adamczyk');
    check(
      /Adamczyk/.test(await page.locator('.member-table tbody').innerText()),
      'search words match name and constituency in any order',
    );
    await page.fill('#member-search', 'swietokrzyskie');
    check(
      (await page.locator('.member-table tbody tr').count()) > 5,
      'search without Polish letters finds a voivodeship',
    );
    await page.click('.search-clear');
    check((await page.inputValue('#member-search')) === '', 'the clear button empties the search');
    check(
      (await page.evaluate(() => document.activeElement?.id)) === 'member-search',
      'clearing keeps the focus in the search',
    );

    await page.focus('#member-club');
    await page.keyboard.press('Enter');
    await page.waitForSelector('[role="listbox"]');
    for (const theme of ['light', 'dark']) {
      await setTheme(page, theme);
      const violations = await axeViolations(page);
      check(
        violations.length === 0,
        `axe with the club list open (${theme}): ${JSON.stringify(violations.map((v) => [v.id, v.nodes[0].target]))}`,
      );
    }
    check(
      await page
        .locator('[role="option"]')
        .evaluateAll((all) => all.every((el) => el.scrollHeight <= el.clientHeight + 1)),
      'names in the club list do not overlap',
    );
    check(
      /Klub Parlamentarny/.test(await page.locator('[role="listbox"]').innerText()),
      'the club list shows full names',
    );
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(100);
    await page.keyboard.press('Enter');
    await page.waitForSelector('[role="listbox"]', { state: 'detached' });
    check(/club=/.test(page.url()), 'a club chosen with the keyboard is in the URL');
    check(
      (await page.evaluate(() => document.activeElement?.id)) === 'member-club',
      'the focus returns to the club button',
    );
    const chosen = await page.locator('#member-club .select-text').innerText();
    const clubs = await page.locator('.member-table .club-chip').allInnerTexts();
    check(
      clubs.length > 0 && clubs.every((name) => name === chosen),
      'the list shows only the chosen club',
    );
    await openMenu(page, 'member-club');
    await page.keyboard.press('Escape');
    await page.waitForSelector('[role="listbox"]', { state: 'detached' });
    check(/club=/.test(page.url()), 'Escape leaves the choice as it was');
    await page.click('.result-line .text-btn');
    check(!/club=/.test(page.url()), 'one button clears the filters');

    await page.goto(`${baseUrl}/pl/sejm/votes/`, { waitUntil: 'networkidle' });
    await page.focus('input[name="vote-outcome"]:checked');
    await page.keyboard.press('ArrowRight');
    check(page.url().includes('outcome=adopted'), 'arrow keys choose the outcome');
    const outcomes = await page.locator('.vote-item .outcome').allInnerTexts();
    check(
      outcomes.length === 10 && outcomes.every((text) => text === 'Przyjęto'),
      'only adopted votes are listed',
    );
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.click('.day-bars a');
    await page.waitForURL(/[?&]day=/);
    await page.waitForLoadState('networkidle');
    check(/[?&]day=\d{4}-\d\d-\d\d/.test(page.url()), 'a day bar links to that day');
    check(
      (await page.locator('.result-line .text-btn').count()) === 1,
      'the day from the link filters the list',
    );

    await page.goto(`${baseUrl}${sejmVotePath}`, { waitUntil: 'networkidle' });
    check((await page.locator('.ballot-table tbody tr').count()) >= 20, 'ballots need no click');
    check((await page.locator('.pager-nav').count()) === 1, 'ballots paginated');
    const tiles = await page
      .locator('.result-tile .stat-value')
      .evaluateAll((all) => all.map((el) => el.dataset.count));
    const counted = await page.locator('.field-wide .segment-count').allInnerTexts();
    check(
      JSON.stringify(counted.slice(1)) === JSON.stringify(tiles),
      `ballot counts ${counted} match the result ${tiles}`,
    );
    await page.click('.pager-btn:has-text("Następna")');
    check(
      await page.evaluate(() => {
        const line = document.querySelector('.result-line p');
        const top = line.getBoundingClientRect().top;
        return document.activeElement === line && top < window.innerHeight;
      }),
      'the next page starts at the top of the list',
    );
    await page.fill('#ballot-filter', 'adamczyk');
    check(/[?&]q=adamczyk/.test(page.url()), 'the ballot search is in the URL');
    const profile = await page.locator('.ballot-table a').first().getAttribute('href');
    check(
      (await page.goto(`${baseUrl}${profile}`))?.status() === 200,
      'a name in the ballots opens the profile',
    );

    await page.goto(`${baseUrl}${mpPath}`, { waitUntil: 'networkidle' });
    const rows = page.locator('.record-table tbody tr:not(.group-row)');
    const shownRows = () => rows.evaluateAll((all) => all.filter((row) => row.offsetParent).length);
    check((await shownRows()) === 10, 'a record opens with the ten latest votes');
    await page.focus('#record-latest');
    await page.keyboard.press('ArrowRight');
    check((await shownRows()) === (await rows.count()), 'the whole record is one key away');

    await page.goto(`${baseUrl}/pl/`, { waitUntil: 'networkidle' });
    await page.fill('.find-row input', 'adamczyk');
    await page.keyboard.press('Enter');
    await page.waitForURL(/\/pl\/sejm\/\?q=adamczyk/);
    await page.waitForFunction(
      () => document.querySelectorAll('.member-table tbody tr').length < 10,
    );
    check(
      /Adamczyk/.test(await page.locator('.member-table tbody').innerText()),
      'the search on the home page opens the filtered list',
    );

    await page.emulateMedia({ reducedMotion: null });

    await page.goto(`${baseUrl}/pl/about/`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.getElementById('method').scrollIntoView());
    await page.waitForTimeout(600);
    const current = await page
      .locator('[data-toc-link][aria-current="location"]')
      .first()
      .getAttribute('href');
    check(current !== null, 'scroll-spy marks a section');
    await page.goto(`${baseUrl}/pl/`, { waitUntil: 'networkidle' });
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(600);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(900);
    check(
      (await page.locator('[data-toc-link][aria-current="location"]').getAttribute('href')) ===
        '#chamber',
      'the first section is current again at the top',
    );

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

    for (const motion of ['no-preference', 'reduce']) {
      const ctx = await browser.newContext({
        viewport: { width: 390, height: 800 },
        reducedMotion: motion,
      });
      const p = await ctx.newPage();
      await p.goto(`${baseUrl}/pl/sejm/`, { waitUntil: 'networkidle' });
      const inView = () =>
        p.evaluate(() =>
          ['.supb__toggle', '.a11yp__toggle'].map((selector) => {
            const box = document.querySelector(selector).getBoundingClientRect();
            return box.top < window.innerHeight && box.width >= 44 && box.height >= 44;
          }),
        );
      const scroll = async (y) => {
        await p.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
        await p.waitForTimeout(350);
      };
      const expect = async (shown, when) => {
        const state = await inView();
        check(
          state.every((value) => value === shown),
          `floating buttons ${shown ? 'shown' : 'out of the way'} ${when} (${motion}): ${state}`,
        );
      };
      await expect(true, 'at the top');
      await scroll(900);
      await expect(false, 'after scrolling down');
      await scroll(800);
      await expect(true, 'after scrolling up');
      await scroll(1400);
      await expect(false, 'after scrolling down again');
      await p.focus('.a11yp__toggle');
      await p.waitForTimeout(350);
      await expect(true, 'on keyboard focus');
      await scroll(1800);
      await expect(true, 'while one has the focus');
      await p.evaluate(() => document.activeElement.blur());
      await scroll(2000);
      await expect(false, 'once the focus has left');
      await scroll(100_000);
      await expect(true, 'at the end of the page');
      const corner = await p.evaluate(() => {
        const buttons = [...document.querySelectorAll('.supb__toggle, .a11yp__toggle')].map(
          (node) => node.getBoundingClientRect(),
        );
        const items = [...document.querySelectorAll('.site-footer :is(p, a, button)')];
        return {
          right: buttons.every((box) => box.left > 300 && box.right <= 390),
          covered: items
            .filter((node) => {
              const box = node.getBoundingClientRect();
              return buttons.some(
                (button) =>
                  box.width > 0 &&
                  box.right > button.left &&
                  box.left < button.right &&
                  box.bottom > button.top &&
                  box.top < button.bottom,
              );
            })
            .map((node) => node.textContent.trim().slice(0, 30)),
        };
      });
      check(corner.right, `floating buttons stand in the right corner of a phone (${motion})`);
      check(
        corner.covered.length === 0,
        `floating buttons cover the footer (${motion}): ${corner.covered.join(', ')}`,
      );
      await p.setViewportSize({ width: 1280, height: 800 });
      await p.waitForTimeout(350);
      const lefts = await p.$$eval('.supb__toggle, .a11yp__toggle', (nodes) =>
        nodes.map((node) => node.getBoundingClientRect().left),
      );
      check(
        lefts.every((left) => left === 16),
        `floating buttons stay on the left of a wide screen (${motion}): ${lefts}`,
      );
      await ctx.close();
    }

    const reduced = await browser.newContext({
      reducedMotion: 'reduce',
      viewport: { width: 1280, height: 900 },
    });
    const rpage = await reduced.newPage();
    await rpage.goto(`${baseUrl}/pl/`, { waitUntil: 'networkidle' });
    check((await faded(rpage)).length === 0, 'reduced motion shows all content immediately');

    for (const width of WIDTHS) {
      const ctx = await browser.newContext({ viewport: { width, height: 800 } });
      const p = await ctx.newPage();
      for (const path of [
        '/pl/',
        '/pl/sejm/',
        '/pl/sejm/votes/',
        '/en/sejm/votes/',
        '/pl/europarl/votes/',
        mpPath,
        sejmVotePath,
        '/pl/sources/',
      ]) {
        for (const theme of ['light', 'dark']) {
          await p.goto(`${baseUrl}${path}`, { waitUntil: 'networkidle' });
          await setTheme(p, theme);
          const result = await p.evaluate(() => {
            const out = [];
            const vw = window.innerWidth;
            if (document.documentElement.scrollWidth > vw) out.push('scrollWidth');
            const cells = '.table-scroll, .club-cell-head, .tally-line > div, .segment-face';
            for (const el of document.querySelectorAll(cells)) {
              if (el.scrollWidth > el.clientWidth + 1) out.push(`cut ${el.className || 'tally'}`);
            }
            for (const el of document.querySelectorAll('main :is(h1, h2, p, dl, ul, input)')) {
              if (el.getBoundingClientRect().right > vw + 1)
                out.push(`${el.tagName} past the edge`);
            }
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
