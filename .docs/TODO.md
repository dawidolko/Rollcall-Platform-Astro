# Rollcall: TODO

Work list for any coding agent or person. Read `AGENTS.md`, the README, [architecture](architecture.md), [data sources](data-sources.md) and [roadmap](roadmap.md) first. Tick a task only after its check passes.

## State (2026-12-01)

Data jobs, real snapshots (499 Sejm MPs, 12 clubs, 160 Sejm votes across proceedings 68–69; 53 Polish MEPs, 7 groups, 274 EP roll-call votes across 4 November 2026 plenary meetings), bilingual Astro 5 + Vue 3 screens, Pagefind search index, accessibility panel (`public/a11y/`), SEO endpoints (`robots.txt`, `sitemap.xml`, `llms.txt`, `og-image.svg`), GitHub Actions workflows, unit tests and Playwright + axe WCAG 2.2 AA tests are implemented and passing. Remaining before launch: visual screenshot review and README banner/screenshots, GitHub Pages activation on `rollcall.dawidolko.pl`, optional `PATRONITE_URL` from the owner, and release tag.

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
- [ ] **Design.** Matches the Design section of the README, differs from the other apps, light and dark, reviewed on screenshots.

### 3. Support

- [x] **GitHub Sponsors** link in the footer and in a Support section, PL and EN.
- [ ] **Patronite.** Read from one `PATRONITE_URL` constant, hidden while empty. The owner gives the address; then add the `custom:` entry to `.github/FUNDING.yml`.

### 4. Publication

- [x] **Deploy workflow.** GitHub Pages behind the quality gates; the build output contains `CNAME`. A scheduled workflow refreshes the data.
- [ ] **Go live.** Pages with the workflow source, custom domain `rollcall.dawidolko.pl`, HTTPS enforced, the live site checked.
- [ ] **README** in the ZbudujKompa shape with a banner and real screenshots; `.docs/` and `CHANGELOG.md` up to date.
- [ ] **Release.** Version bump, tag and GitHub release with user-facing notes.
