<p align="center">
  <a href="https://rollcall.dawidolko.pl/pl/"><img src="docs/readme/banner.webp" alt="Rollcall: how your representatives actually vote, official records of the Polish Sejm and the European Parliament" width="100%"></a>
</p>

# Rollcall

> **How your representatives actually vote**

**Rollcall** shows what representatives do, not what they say. For every member of the Polish Sejm (term 10) and every Polish member of the European Parliament it lists their votes, how many votes they cast and how many of them differed from their group's majority at the time of the vote, with full per-club breakdowns. Official records only: no scores, no rankings, no commentary.

[![Deploy](https://github.com/dawidolko/Rollcall-Platform-Astro/actions/workflows/deploy.yml/badge.svg)](https://github.com/dawidolko/Rollcall-Platform-Astro/actions/workflows/deploy.yml)
![Astro 7](https://img.shields.io/badge/Astro-7-2f3b52)
![Vue 3](https://img.shields.io/badge/Vue-3-42b883)
![WCAG 2.2 AA](https://img.shields.io/badge/WCAG%202.2-AA-16A34A)
![License](https://img.shields.io/badge/License-MIT-green)

**[Live site](https://rollcall.dawidolko.pl/pl/)** · [Screenshots](#screenshots) · [Getting started](#getting-started)

## Features

- **Photographic home page** with live tiles (MPs, votes in the snapshot, MEPs, EP roll calls), the latest Sejm vote, a search for members of the Sejm and a chamber composition widget
- **Find your representative** by name, club or group, constituency and voivodeship, in any word order and without Polish letters: 499 Sejm MPs and 53 Polish MEPs, alphabetical, sortable by name or club, paginated (10, 25, 50) with search, filters and page kept in the URL
- **Vote lists** grouped by agenda item, narrowed by outcome and day, newest or oldest first
- **Every vote explained**: the result, a breakdown by club or group and a searchable list of how each member voted, with links to their pages
- **Counts, not scores**: votes cast and votes against the club majority, using each member's club at the time of each Sejm vote
- **Section sidebar** with scroll-spy on every long page, a data table next to every chart, sources and update date on every screen, stale snapshots labelled
- **Bilingual and accessible**: Polish and English under `/pl/` and `/en/` with the same English URL slugs, light and dark themes, controls that work from the keyboard ([Reka UI](https://reka-ui.com) selects, native radio groups), reduced-motion support, WCAG 2.2 AA checked with axe-core

## Screenshots

| Home, light                                            | Home, dark                                           |
| ------------------------------------------------------ | ---------------------------------------------------- |
| ![Home page, light theme](docs/readme/home-light.webp) | ![Home page, dark theme](docs/readme/home-dark.webp) |

| MPs with pagination                                | A vote                                | Home on a phone                                       |
| -------------------------------------------------- | ------------------------------------- | ----------------------------------------------------- |
| ![The Sejm MP directory](docs/readme/members.webp) | ![A Sejm vote](docs/readme/vote.webp) | ![Home page on a phone](docs/readme/home-mobile.webp) |

## Data Sources

| Source                               | What it gives                             | Access         | Terms                       |
| ------------------------------------ | ----------------------------------------- | -------------- | --------------------------- |
| Sejm API (`api.sejm.gov.pl`)         | MPs, clubs, sittings, roll-call votes     | Public, no key | Public information          |
| European Parliament Open Data Portal | Polish MEPs, plenary sittings, roll calls | Public, no key | Free reuse with attribution |

Data refresh: **daily** via `.github/workflows/refresh-data.yml`, which commits the snapshot and starts a new deployment. The snapshot covers the latest sittings, not the whole term; each page says so. For MEPs the group is the current one (the portal gives no group per vote date). Hero photograph: Sala posiedzeń plenarnych Sejmu by Piotr Waglowski (VaGla), public domain, via Wikimedia Commons (see `public/credits.json` and the Sources page).

## Accessibility

Landmarks, one `h1` per page, skip link, visible focus, keyboard use for every control, a menu that closes on Escape and traps focus, contrast checked, targets of at least 24 px, no horizontal scroll from 320 px, `prefers-reduced-motion` respected, a table next to every chart. On phones the floating buttons (`public/float-tuck.js`) stand in the right corner, where lines of text end, move away while the page is scrolled down and come back on scrolling up, at both ends of the page and on keyboard focus. The optional panel in `public/a11y/` helps with reading and does not by itself make a site WCAG compliant.

## Testing

```bash
npm run test:unit   # statistics, helpers, language-file parity
npm run test:e2e    # Playwright + axe on every page type, both themes and languages,
                    # overflow at 320-1440 px, CSP violations, search, filters, pagination, floating buttons, menu, scroll-spy, link crawl
npm run verify      # secrets, types, lint, format, unit tests, build
```

## Getting Started

```bash
npm install
npm run fetch:all   # refresh the data snapshots
npm run verify
npm run test:e2e
npm run dev
```

Node 24. `npm run images <original.jpg>` rebuilds the hero images; `node scripts/screenshots.mjs <dir>` takes screenshots of the built site.

## Project Structure

```text
data/            committed JSON snapshots (members, votes, clubs)
public/          icons, hero images, credits.json, per-sitting ballot files, a11y panel
scripts/fetch/   one data job per source; lib/stats.mjs holds the pure statistics
scripts/         add-csp.mjs (CSP meta with hashes), build-images.mjs, screenshots.mjs
src/pages/       /pl and /en routes with English slugs
src/components/  Astro and Vue components (Hero, PageToc, Pager, MemberView, VoteView ...);
                 ui/ holds the shared controls (SearchField, SelectMenu, SegmentedChoice, ResultLine)
tests/           unit tests and the Playwright + axe suite
```

## Deployment

GitHub Pages from `.github/workflows/deploy.yml` behind the quality gates; `CNAME` is copied into the output. HTTPS is enforced. The build adds a strict Content-Security-Policy meta tag (script and style hashes, no `unsafe-eval`).

## Design

A public record: warm archival paper and serif headings, a photograph of the Sejm chamber in the hero, a monochrome hemicycle with a table alternative, a sticky section sidebar, quiet motion (count-up, view transitions) that stops under reduced motion, and no party colours.

## Related Projects

- **[Verifirm](https://verifirm.dawidolko.pl)**: check a company before you pay
- **[Skyboard](https://skyboard.dawidolko.pl)**: flights, delays and airports live

## Support

Rollcall is free, without ads and without tracking. If you want to help keep it running, you can support the work through [GitHub Sponsors](https://github.com/sponsors/dawidolko) (monthly or one-time) or [Buy Coffee](https://buycoffee.to/dawidolko) (one-time, BLIK or card).

## License

[MIT](LICENSE) © [Dawid Olko](https://dawidolko.pl). Official data belongs to its respective public sources.

## Author

**Dawid Olko**, Fullstack / AI Developer

[Website](https://dawidolko.pl) · [Portfolio](https://olkodawid.dawidolko.pl) · [CV](https://cv.dawidolko.pl) · [LinkedIn](https://www.linkedin.com/in/dawidolko/) · [GitHub](https://github.com/dawidolko)
