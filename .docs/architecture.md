# Architecture

A daily job fetches new sittings and votes and writes them into `data/` (and per-sitting ballot files into `public/data/`). Astro prerenders a page for every member and every vote, so each record has a stable, linkable URL under `/pl/` and `/en/` with the same English slugs.

## Stack

- **Framework:** Astro 7 with Vue 3 islands (directories, pagination, ballot lists), TypeScript
- **Charts:** hand-written SVG with a table alternative (no chart library)
- **Data jobs:** Node 24 scripts, scheduled GitHub Actions; a data commit dispatches the deploy workflow
- **Security:** Content-Security-Policy meta tag with hashes added by `scripts/add-csp.mjs` after the build
- **Hosting:** GitHub Pages

## Installable app

- **Manifests:** `public/manifest.webmanifest` (Polish, start `/pl/`) and `public/manifest-en.webmanifest` (English, start `/en/`), both with `id` and `scope` `/`. `src/layouts/BaseLayout.astro` links the one of the page's language; the root redirect page links the Polish one.
- **Service worker:** `public/sw.js`, registered by `public/pwa.js` on every page. Files under `/_astro/` carry a content hash, so they are served cache-first; everything else on the same origin (pages, the JSON ballot files, images) is network-first, so a data refresh shows up at once, with the cached copy used only offline and the language start page as the fallback for an uncached page. Cross-origin requests are never touched. `/pl/`, `/en/`, `pwa.js` and the support button are cached at install.
- **Versions:** `npm run build` ends with `.tools/scripts/stamp-sw.mjs dist`, which writes the commit SHA (a timestamp locally) into the cache name and strips the header comments of `sw.js` and `pwa.js`. A new worker deletes older caches once it takes over; it waits until the reader accepts the "new version" notice.
- **Install button:** `pwa.js` sets `<html data-pwa="prompt">` when the browser offers installation (or `ios`, where a click explains Share, then Add to Home Screen), and only then the footer's install button is shown.
- **CSP:** `default-src 'self'` covers the worker and the manifests; `script-src` and `style-src` include `'self'`, which the support button's script and stylesheet need.

## Support placements

- Footer: `src/components/SupportLinks.astro`, GitHub Sponsors and Buy Coffee as two equal buttons with `data-support` attributes; Patronite appears only once `PATRONITE_URL` is set.
- Header: `src/components/NavSupport.astro`, a heart pill with a panel (hover, focus or click; Escape, a click elsewhere or focus leaving closes it), icon only up to 1100 px; at 896 px and below, where the navigation folds behind the menu button, the same options end the open menu.
- Home page: the Support section offers both buttons.
- Floating button: `public/support/` is a byte-identical copy of the shared master (ignored by Prettier and ESLint), loaded next to the accessibility panel; below 1265 px the footer keeps 8rem of bottom padding so neither floating button covers it.
- The links live in `src/lib/support.ts` (`GITHUB_SPONSORS_URL`, `BUY_COFFEE_URL`, `PATRONITE_URL`).

## Routes

`/pl|en/`, `sejm/`, `sejm/mp/<slug>/`, `sejm/votes/`, `sejm/votes/<id>/`, `europarl/`, `europarl/mep/<slug>/`, `europarl/votes/`, `europarl/votes/<id>/`, `about/`, `sources/`, `accessibility/`. No Polish slugs exist, so no redirect table is needed.

## Method

Club majority is computed per vote among members who voted; a tie gives no majority. For the Sejm the club comes from the vote record itself (club at the time of the vote). The EP portal gives no group per vote date, so MEPs use their current group and the UI says so.
