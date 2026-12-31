# Architecture

A daily job fetches new sittings and votes and writes them into `data/` (and per-sitting ballot files into `public/data/`). Astro prerenders a page for every member and every vote, so each record has a stable, linkable URL under `/pl/` and `/en/` with the same English slugs.

## Stack

- **Framework:** Astro 7 with Vue 3 islands (directories, pagination, ballot lists), TypeScript
- **Controls:** `src/components/ui/`. `SelectMenu.vue` stands on Reka UI (the headless library for Vue: keyboard, typeahead and ARIA for the list box); `SegmentedChoice.vue` is a native radio group and `SearchField.vue` a native search input, which need no library. The select shows a plain look-alike button until the island is mounted. Reka's `SelectViewport` is not used, because it injects a `<style>` element that the CSP refuses; the list scrolls through a class in `src/styles/controls.css`. While a list is open, the rest of the page is `inert`.
- **Charts:** hand-written SVG with a table alternative (no chart library)
- **Data jobs:** Node 24 scripts, scheduled GitHub Actions; a data commit dispatches the deploy workflow
- **Security:** Content-Security-Policy meta tag with hashes added by `scripts/add-csp.mjs` after the build
- **Hosting:** GitHub Pages

## Lists

- `src/lib/search.ts` folds case and Polish letters and matches words in any order; `src/lib/usePaged.ts` holds page, size and the jump to the result line; `src/lib/listState.ts` keeps search, filters and page in the address.
- **Ballots of a vote:** `src/lib/ballots.ts` reads the per-sitting files in `public/data/` during the build, and `src/lib/ballotText.ts` packs the names of one vote into a short text for the island `BallotList.vue`. The first page of names is in the HTML, and a reader never downloads the file of a whole sitting. The files stay public for reuse.
- **Record of a member:** `MemberView.astro` groups the votes by agenda item; the choice between latest, all and against the club is made of radio buttons and CSS, without script.

## Floating buttons on phones

`public/float-tuck.js` is one file without dependencies or a stylesheet, written to be copied to the other apps. Below 640 px it puts the support and accessibility buttons in the right corner instead of the left one, moves them under the edge while the page is scrolled down and brings them back on scrolling up, at the top, at the end of the page and on keyboard focus. The buttons stay in the tab order and keep their size; with reduced motion they move without the slide. The shared copies in `public/support/` and `public/a11y/` are not changed.

## Installable app

- **Manifests:** `public/manifest.webmanifest` (Polish, start `/pl/`) and `public/manifest-en.webmanifest` (English, start `/en/`), both with `id` and `scope` `/`. `src/layouts/BaseLayout.astro` links the one of the page's language; the root redirect page links the Polish one.
- **Service worker:** `public/sw.js`, registered by `public/pwa.js` on every page. Files under `/_astro/` carry a content hash, so they are served cache-first; everything else on the same origin (pages, the JSON ballot files, images) is network-first, so a data refresh shows up at once, with the cached copy used only offline and the language start page as the fallback for an uncached page. Cross-origin requests are never touched. `/pl/`, `/en/`, `pwa.js` and the support button are cached at install.
- **Versions:** `npm run build` ends with `.tools/scripts/stamp-sw.mjs dist`, which writes the commit SHA (a timestamp locally) into the cache name and strips the header comments of `sw.js` and `pwa.js`. A new worker deletes older caches once it takes over; it waits until the reader accepts the "new version" notice.
- **Install button:** `pwa.js` sets `<html data-pwa="prompt">` when the browser offers installation (or `ios`, where a click explains Share, then Add to Home Screen), and only then the footer's install button is shown.
- **CSP:** `default-src 'self'` covers the worker and the manifests; `script-src` and `style-src` include `'self'`, which the support button's script and stylesheet need.

## Support placements

- Footer: `src/components/SupportLinks.astro`, GitHub Sponsors and Buy Coffee as two equal buttons with `data-support` attributes; Patronite appears only once `PATRONITE_URL` is set.
- Header: `src/components/NavSupport.astro`, a heart pill with a panel (hover, focus or click; Escape, a click elsewhere or focus leaving closes it), icon only up to 1100 px; at 896 px and below, where the navigation folds behind the menu button, the same options end the open menu.
- Home page: the last section, "Support", offers both buttons.
- Floating button: `public/support/` is a byte-identical copy of the shared master (ignored by Prettier and ESLint), loaded next to the accessibility panel; below 1265 px the footer keeps 8rem of bottom padding so neither floating button covers it.
- The links live in `src/lib/support.ts` (`GITHUB_SPONSORS_URL`, `BUY_COFFEE_URL`, `PATRONITE_URL`).

## Routes

`/pl|en/`, `sejm/`, `sejm/mp/<slug>/`, `sejm/votes/`, `sejm/votes/<id>/`, `europarl/`, `europarl/mep/<slug>/`, `europarl/votes/`, `europarl/votes/<id>/`, `about/`, `sources/`, `accessibility/`. No Polish slugs exist, so no redirect table is needed.

## Method

Club majority is computed per vote among members who voted; a tie gives no majority. For the Sejm the club comes from the vote record itself (club at the time of the vote). The EP portal gives no group per vote date, so MEPs use their current group and the UI says so.
