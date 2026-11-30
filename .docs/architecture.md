# Architecture

A daily job fetches new sittings and votes and writes them into `data/`. Astro prerenders a page for every member and every vote, so each record has a stable, linkable URL.

## Stack

- **Framework:** Astro 5 with Vue 3 islands, TypeScript
- **Search:** Pagefind, built at deploy time
- **Charts:** Apache ECharts
- **Data jobs:** Node 24 scripts, scheduled GitHub Actions
- **Hosting:** GitHub Pages
