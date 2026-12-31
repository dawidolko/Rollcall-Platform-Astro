# Rollcall: TODO

Work list for any coding agent or person. Read `AGENTS.md`, the README, [architecture](architecture.md), [data sources](data-sources.md) and [roadmap](roadmap.md) first. Tick a task only after its check passes.

## State (2026-12-31)

Version 0.5.1, live at https://rollcall.dawidolko.pl. Sejm API and European Parliament portal, refreshed every day; neutral counts only, no scores and no rankings. The deploy of the data of 2026-12-31 failed, see "Found on 2026-12-31"; the site shows the build from that morning.

Ideas: more Sejm sittings per snapshot (size budget), MEP group history when the portal offers it.

Progress: 72% (13 of 18 tasks of this list are done, each counts as one).

## Who can take what

| Who                              | Open tasks | Start with                                                                                                |
| -------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------- |
| An agent alone                   | 4          | Member table at 320 px.<br>Refresh when the European Parliament does not answer.<br>Terms of the sources. |
| An agent, then a person reads it | 0          | nothing                                                                                                   |
| Any person                       | 0          | nothing                                                                                                   |
| The owner                        | 1          | Patronite.                                                                                                |
| The lawyer                       | 0          | nothing                                                                                                   |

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
- [ ] **Patronite.** The owner gives the profile address, or decides that GitHub Sponsors and Buy Coffee are enough. Then set `PATRONITE_URL` in `src/lib/support.ts` and add the `custom:` entry to `.github/FUNDING.yml`, or remove the constant. Who: person (the owner).

### 4. Publication

- [x] **Deploy workflow.** GitHub Pages behind the quality gates; the build output contains `CNAME`. A scheduled workflow refreshes the data.
- [x] **Go live.** Pages with the workflow source, custom domain `rollcall.dawidolko.pl`, HTTPS enforced, the live site checked.
- [x] **README** in the ZbudujKompa shape with a banner and real screenshots; `.docs/` and `CHANGELOG.md` up to date.
- [x] **Release.** Version bump, tag and GitHub release with user-facing notes.

### Found on 2026-12-31

- [ ] **Member table at 320 px.** The browser test stops the deploy: `overflow /pl/sejm/ @320 dark: cut table-scroll member-table`, seen after the data refresh of 2026-12-31 12:22 UTC. Until it passes no new data reaches the site. Who: agent.
- [ ] **Refresh when the European Parliament does not answer.** On 2026-12-24 its API gave an error 500 and the job ended before the commit, so the fresh Sejm snapshot was lost too. Keep the old snapshot of the failed source and save the other. Who: agent.
- [ ] **Terms of the sources.** `.docs/data-sources.md` asks for a new check of endpoints, limits, terms and attribution before v1.0.0; the last one is from 2026-11-30. Who: agent.
- [ ] **npm audit.** On 2026-12-31 it reports high or critical advisories in css-select, domutils and js-yaml. The CSS packages come in with the build of static pages, the rest with the test and lint tools; no page ships them. Who: agent.
