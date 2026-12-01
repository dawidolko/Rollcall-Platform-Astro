# Changelog

## 0.2.0 (2026-12-01)

- Added official data fetch jobs for the Polish Sejm Term 10 API (`scripts/fetch/sejm.mjs`) and the European Parliament Open Data Portal (`scripts/fetch/europarl.mjs`) with shape validation and pure voting statistics (`scripts/fetch/lib/stats.mjs`).
- Committed real snapshots for 499 Sejm MPs, 12 clubs, 160 Sejm roll-call votes, 53 Polish MEPs, 7 groups and 274 EP roll-call votes, with compact per-sitting/per-meeting JSON ballot files loaded on demand.
- Built the bilingual (PL/EN) Astro 5 + Vue 3 application: neutral hemicycle visual with table alternative, searchable MP/MEP directories, individual member voting records (attendance and votes against own club), vote breakdown pages, SEO endpoints (`robots.txt`, `sitemap.xml`, `llms.txt`, `og-image.svg`), Pagefind search index, light/dark themes, accessibility panel (`public/a11y/`), and GitHub Sponsors / `PATRONITE_URL` support wiring.
- Added quality gates (`check:secrets`, `typecheck`, `lint`, `format:check`, `test:unit`, `test:e2e` with Playwright + axe WCAG 2.2 AA, `verify`) and GitHub Actions workflows for Pages deployment and daily data refresh.

## 0.1.0 (2026-11-30)

- The plan: features, data sources with their terms, architecture, technology stack, design direction and roadmap.
- The repository structure, the domain (rollcall.dawidolko.pl) and the GitHub Sponsors button.
