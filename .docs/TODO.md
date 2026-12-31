# Rollcall: TODO

Work list for any coding agent or person. Read `AGENTS.md`, the README, [architecture](architecture.md), [data sources](data-sources.md) and [roadmap](roadmap.md) first. Tick a task only after its check passes.

## State (2026-12-02, v0.3.0)

Reviewed and reworked after the first build: neutral counts only, photographic hero (public-domain Sejm chamber), section sidebar with scroll-spy, paginated lists with URL state, English slugs under `/pl` and `/en`, new About, Sources and Accessibility pages, CSP meta tag, axe, overflow, CSP and crawl tests, Astro 7 with 0 audit findings. Live on `https://rollcall.dawidolko.pl` with HTTPS. Waiting for the owner: `PATRONITE_URL`.

Ideas: more Sejm sittings per snapshot (size budget), MEP group history when the portal offers it, a site search.

## Rules

- Code, docs and commit messages in English, Conventional Commits, no `Co-Authored-By` or "generated with" trailers.
- One multi-line header comment at the top of each source file, no comments inside function bodies.
- Every visible string in `lang/pl.json` and `lang/en.json`, same keys.
- Only real data from the sources in [data sources](data-sources.md). A source without its key is skipped cleanly and labelled "not connected yet" in the UI. Never commit or print a key.
- No new paid service, no account creation. Stage files by name, never force push, never skip a hook or weaken a test.
- One agent per repository at a time.

## References

- Structure, quality gates, deploy workflow, README shape: the public repository `dawidolko/ZbudujKompa`.
- Accessibility panel: `public/a11y/` (the same copy as in `dawidolko/CVForge-Platform`). Never claim it makes a site WCAG compliant.

## Tasks

### 1. Application

- [x] **Data jobs** for the Sejm API and the European Parliament portal.
- [x] **Screens:** find a representative, voting record, attendance and votes against own club, one vote explained. Strictly neutral: no scores, no rankings.

### 2. Quality

- [x] **Scripts.** `check:secrets`, `typecheck`, `lint`, `format:check`, `test`, `build` and `verify` all exist and pass.
- [x] **Tests.** Unit tests of the data jobs and Playwright tests of the main flows and both themes.
- [x] **Accessibility, WCAG 2.2 AA.** Landmarks, one h1, skip link, visible focus, full keyboard use (a table alternative for every map and chart), contrast, reduced motion, form labels, 360 px layout. An axe test passes on the main pages.
- [x] **SEO.** Title, description, canonical, hreflang PL and EN, Open Graph and Twitter image (1200 x 630), JSON-LD, `robots.txt`, `sitemap.xml`, `llms.txt`.
- [x] **Design.** Matches the Design section of the README, differs from the other apps, light and dark, reviewed on screenshots.

- [x] **Controls and lists (0.5.0).** Search, filters, votes by agenda item, names on every vote page, short phone rows, floating buttons that move away on phones.

### 3. Support

- [x] **GitHub Sponsors** and **Buy Coffee** in the footer, the header support panel, the open menu and the Support section, PL and EN.
- [ ] **Patronite.** Read from one `PATRONITE_URL` constant, hidden while empty. The owner gives the address; then add the `custom:` entry to `.github/FUNDING.yml`.

### 4. Publication

- [x] **Deploy workflow.** GitHub Pages behind the quality gates; the build output contains `CNAME`. A scheduled workflow refreshes the data.
- [x] **Go live.** Pages with the workflow source, custom domain `rollcall.dawidolko.pl`, HTTPS enforced, the live site checked.
- [x] **README** in the ZbudujKompa shape with a banner and real screenshots; `.docs/` and `CHANGELOG.md` up to date.
- [x] **Release.** Version bump, tag and GitHub release with user-facing notes.
