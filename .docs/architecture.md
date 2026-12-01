# Architecture

A daily job fetches new sittings and votes and writes them into `data/` (and per-sitting ballot files into `public/data/`). Astro prerenders a page for every member and every vote, so each record has a stable, linkable URL under `/pl/` and `/en/` with the same English slugs.

## Stack

- **Framework:** Astro 7 with Vue 3 islands (directories, pagination, ballot lists), TypeScript
- **Charts:** hand-written SVG with a table alternative (no chart library)
- **Data jobs:** Node 24 scripts, scheduled GitHub Actions; a data commit dispatches the deploy workflow
- **Security:** Content-Security-Policy meta tag with hashes added by `scripts/add-csp.mjs` after the build
- **Hosting:** GitHub Pages

## Routes

`/pl|en/`, `sejm/`, `sejm/mp/<slug>/`, `sejm/votes/`, `sejm/votes/<id>/`, `europarl/`, `europarl/mep/<slug>/`, `europarl/votes/`, `europarl/votes/<id>/`, `about/`, `sources/`, `accessibility/`. No Polish slugs exist, so no redirect table is needed.

## Method

Club majority is computed per vote among members who voted; a tie gives no majority. For the Sejm the club comes from the vote record itself (club at the time of the vote). The EP portal gives no group per vote date, so MEPs use their current group and the UI says so.
