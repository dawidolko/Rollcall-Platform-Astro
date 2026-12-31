# Changelog

## Unreleased

- The headings of the member table fit a 320 px screen with any font: a sort button that lacks room takes two lines instead of running past the edge.
- Support has two choices, GitHub Sponsors and Buy Coffee. The empty place kept for a Patronite link is gone, together with its texts.

## 0.5.1 (2026-12-31)

- On phones the support and accessibility buttons stand in the right corner, where lines of text end, instead of on the left, where every line begins. The notice about a new version and the last row of the footer leave that corner free. On wider screens nothing changes.

## 0.5.0 (2026-12-31)

Lists that are quicker to search and pages that fit a phone.

- Member lists: the search takes words in any order, without Polish letters, and also finds the voivodeship and the full name of a club. The club filter shows full names, one button clears the filters, and on phones a member takes two short lines instead of a card.
- Vote lists: votes on one agenda item stand under one title. The list can be narrowed by outcome and by day and sorted by date, and the choice stays in the address.
- A vote page shows how every member voted without a "Load" button. The names can be searched, filtered by the vote cast and linked to, and they lead to the member's page. The full file of a sitting (about 6 MB) is no longer downloaded for this.
- A member page opens with the ten latest votes; two more buttons show the whole record or only the votes against the club.
- On phones the result of a vote comes first and the votes by club take one row each.
- The home page has a search field for members of the Sejm and shows each piece of information once.
- The support and accessibility buttons slide away on phones while the page is scrolled down and come back on scrolling up, at the top, at the end and on keyboard focus.
- The list of sections marks the first section at the top of the page.
- The note above the votes of the European Parliament says that the results are those of the whole chamber.
- Select lists stand on Reka UI and work fully from the keyboard; choices between a few options are native radio buttons.
- Gone: the fade-in on scroll, the sideways card rails, the small labels above headings and the bar chart that repeated three numbers.

## 0.4.2 (2026-12-26)

New pictures for shared links.

- Shared links have a new picture: the page itself above a band with the logo, the name and the address.

## 0.4.1 (2026-12-25)

Small fixes.

- The update notice fits a phone: the words and the close button on one row, "Refresh" over the full width below, so nothing runs out of the box at 320 px.
- The root page has a real title and a share card.
- When the European Parliament does not answer, its data is asked for again and the data of the Sejm is published without waiting for it.
- The support button hides while the accessibility panel is open, so the two no longer stand on each other.

## 0.4.0 (2026-12-07)

- Support: the footer has a "Support the project" block with GitHub Sponsors and Buy Coffee as two equal buttons, the header a heart pill that opens a small panel with both (hover, focus or click; Escape, a click elsewhere or focus leaving closes it), the open menu ends with the same two options, the home page's Support section offers Buy Coffee next to GitHub Sponsors, and the shared floating support button sits above the accessibility button. `.github/FUNDING.yml` lists both.
- Installable app: per-language web app manifests (`manifest.webmanifest` replaces `site.webmanifest`, start `/pl/`, plus `manifest-en.webmanifest`, start `/en/`) with a maskable icon, a hand-written service worker (`public/sw.js`: content-hashed `/_astro/` files cache-first, pages and data snapshots network-first, offline fallback to the language start page) stamped with the build version after the build, a notice when a new version is ready, and an install button in the footer that appears only when the browser offers installation. Pages carry `theme-color`.
- Header: the navigation folds behind the menu button at 896 px and below (was 768 px) and its links never wrap; before, Polish links such as "Parlament Europejski" broke onto two lines between 769 and about 810 px. Up to 1100 px the support pill shows only its heart.
- Footer: three columns, with the language link at the end of the project links and the install and back-to-top buttons below them; below 1265 px the footer ends with room for the floating buttons, so they never cover its last row.
- The record and the tally board: Crimson Pro sets the titles like a statute book, Archivo sets the text, and Archivo's condensed cut sets every count, as on the result board in the plenary hall. Both are self-hosted under the OFL, credited on the sources page and backed by metric-matched local fallbacks. Source Serif 4 is gone, so Rollcall no longer shares its type with Verifirm.
- Every vote shows yes, no and abstain as a three-cell tally with a colour key (vote cards, the vote list, the latest vote in the hero) instead of pills that wrapped onto a second line; a vote's result is one ruled board of four large figures.
- Stray coloured bars on card edges are gone (vote cards, club cards, the vote list, the latest-vote box, result figures, the notice box); the outcome badge and the club dot already carry that meaning.
- "How it works" drops its 1-2-3 markers, because the three points are not steps.
- The member directory stacks into one card per member on phones, with the sort buttons kept above the list; the odd hero tile spans the row; chart disclosures have their chevron back; the chart card is full width on phones; the 404 numeral passes contrast.
- Build: the Search Console verification file is left out of the CSP pass, which stopped the build.

### Earlier (2026-12-02)

- Headings are set in Source Serif 4, self-hosted and preloaded (OFL, credited on the sources page), for the look of a printed parliamentary record; section titles carry a paragraph mark and the vote outcome reads as a record stamp.
- One control system: filters, sort and page-size selects share the 44 px height, one radius and a drawn chevron in both themes; labels and small headings are in sentence case.
- On phones the club breakdown of a vote is a compact tally (three figures per row) instead of a tall list.
- Polish pages are Polish throughout: European Parliament votes show the agenda title the Parliament publishes in Polish (new `vote-results` step in the data job), political groups, Sejm clubs, country, majority type and outcome come from Polish dictionaries, the source names are translated, image credits are translated, the 404 page shows one language, and numbers, percentages and plurals use `pl-PL`.
- Every vote now shows its outcome (adopted or rejected) and, for the Sejm, the majority it needed; the breakdown table has full club names, a split bar per club and stacks into cards on phones.
- Photo headers with live figures on the Sejm, European Parliament and both vote-list pages (new European Parliament chamber photograph, CC BY, credited), card rails with scroll snap and arrow buttons for clubs, groups and the latest matters, and the chamber chart in a muted club palette with a legend that highlights a club's seats.
- Member pages: profile card with monogram and club colour, attendance and votes-against-club meters, and the voting record grouped by agenda item.

## 0.3.0 (2026-12-02)

- Lighthouse on the live site: Performance 100, Accessibility 100, Best Practices 100, SEO 100 (mobile and desktop); language switch name now contains its visible text; `llms.txt` uses Markdown links.

- Review of the first build: removed per-member percentage columns and any ordering by statistics (counts only, alphabetical lists), labelled that MEP groups are current, rebuilt the refresh workflow so a data commit triggers a new deployment, removed the unused Pagefind step, replaced the SVG share image with a real 1200x630 PNG.
- New home page: photographic hero (Sejm chamber, public domain, AVIF/WebP/JPEG at three widths, preloaded), live tiles with sparklines, latest vote, chamber composition, latest votes with result bars, how it works, data source status, FAQ, support card and closing call to action.
- Inner pages: section sidebar with scroll-spy and a collapsible mobile bar, page headers with source and date, next-steps strip, paginated member, vote and ballot lists with state in the URL, sortable member table, votes-per-day chart with a table alternative.
- New pages: About (method and limits), Sources (data terms and image credits), Accessibility.
- Accessible mobile menu (Escape, focus trap, focus return), icon theme toggle, richer footer with back to top, motion under `prefers-reduced-motion` (reveal, count-up, view transitions).
- Security: Content-Security-Policy meta tag with script and style hashes added at build, referrer policy, safe-href checks for external record links, Astro 7 / Vitest 5 / sharp updates (npm audit: 0 vulnerabilities).
- Tests: axe on every page type in both themes and languages, overflow at 320 to 1440 px, CSP violations, pagination, menu, scroll-spy, reduced motion and an internal link crawl; helper and language-key usage unit tests.

## 0.2.0 (2026-12-01)

- Added official data fetch jobs for the Polish Sejm Term 10 API (`scripts/fetch/sejm.mjs`) and the European Parliament Open Data Portal (`scripts/fetch/europarl.mjs`) with shape validation and pure voting statistics (`scripts/fetch/lib/stats.mjs`).
- Committed real snapshots for 499 Sejm MPs, 12 clubs, 160 Sejm roll-call votes, 53 Polish MEPs, 7 groups and 274 EP roll-call votes, with compact per-sitting/per-meeting JSON ballot files loaded on demand.
- Built the bilingual (PL/EN) Astro 5 + Vue 3 application: neutral hemicycle visual with table alternative, searchable MP/MEP directories, individual member voting records (attendance and votes against own club), vote breakdown pages, SEO endpoints (`robots.txt`, `sitemap.xml`, `llms.txt`, `og-image.svg`), Pagefind search index, light/dark themes, accessibility panel (`public/a11y/`), and GitHub Sponsors / `PATRONITE_URL` support wiring.
- Added quality gates (`check:secrets`, `typecheck`, `lint`, `format:check`, `test:unit`, `test:e2e` with Playwright + axe WCAG 2.2 AA, `verify`) and GitHub Actions workflows for Pages deployment and daily data refresh.

## 0.1.0 (2026-11-30)

- The plan: features, data sources with their terms, architecture, technology stack, design direction and roadmap.
- The repository structure, the domain (rollcall.dawidolko.pl) and the GitHub Sponsors button.
