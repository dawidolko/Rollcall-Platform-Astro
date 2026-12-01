# Rollcall

> 🏛️ **How your representatives actually vote**

Rollcall shows what representatives do, not what they say. For every member of the Polish Sejm and every Polish member of the European Parliament it lists their votes, their attendance, how often they voted against their own group and the questions they asked. It shows the official records only, without scores, rankings or comments.

![Status](https://img.shields.io/badge/status-planning-orange) ![Version](https://img.shields.io/badge/version-0.1.0-blue) ![Astro 5](https://img.shields.io/badge/Astro_5-2f3b52) ![Pagefind](https://img.shields.io/badge/Pagefind-2f3b52) ![License](https://img.shields.io/badge/License-MIT-green)

**Status:** planning. This release (v0.1.0) holds the plan, the structure and the data sources; the application is built in the next releases. Planned address: [rollcall.dawidolko.pl](https://rollcall.dawidolko.pl).

---

## 🎯 Planned Features

- **Find your representative** by name, party or constituency
- **Voting record**: every vote with the topic and the result, filterable by subject
- **Attendance and independence**: how often a member voted and how often they broke with their group
- **A vote, explained**: one vote with the full breakdown by group and the document it concerned
- **Neutral by design**: official records only, the same treatment for every member and group

## 🌍 Poland First, Then Everywhere

The Polish Sejm comes first. The European Parliament covers members from every EU country with the same screens, so the site is useful to voters anywhere in the EU.

## 📡 Data Sources

| Source                               | What it gives                                | Access         | Terms                       |
| ------------------------------------ | -------------------------------------------- | -------------- | --------------------------- |
| Sejm API                             | MPs, clubs, sittings, votes, interpellations | Public, no key | Public information          |
| European Parliament Open Data Portal | MEPs, plenary sittings, votes                | Public, no key | Free reuse with attribution |

Data refresh: **daily**. Every screen names its source and the time of the last update. The terms of each source are checked again before launch.

## 🏗️ Architecture

A daily job fetches new sittings and votes and writes them into `data/`. Astro prerenders a page for every member and every vote, so each record has a stable, linkable URL.

## 🛠️ Technology Stack

| Area      | Choice                                    |
| --------- | ----------------------------------------- |
| Framework | Astro 5 with Vue 3 islands, TypeScript    |
| Search    | Pagefind, built at deploy time            |
| Charts    | Apache ECharts                            |
| Data jobs | Node 24 scripts, scheduled GitHub Actions |
| Hosting   | GitHub Pages                              |

## 🎨 Design

A public record: a serif typeface, the hemicycle of the chamber as the main visual, and a strict, sober layout with no party colours dominating.

## 📁 Project Structure

```
Rollcall-Platform-Astro/
├── .docs/                 Architecture, data sources and roadmap notes
├── .github/FUNDING.yml    GitHub Sponsors button
├── data/                  Snapshots written by the fetch jobs (JSON), committed
├── docs/readme/           Banner and screenshots for this README
├── lang/                  pl.json and en.json, every visible string
├── public/                Static files served as they are
├── scripts/fetch/         One job per data source, run on a schedule
├── src/                   The application
├── .env.example           Names of the keys the jobs need (values never in git)
├── AGENTS.md              Rules for coding agents working in this repository
├── CHANGELOG.md
├── CNAME                  rollcall.dawidolko.pl
└── LICENSE
```

## 🗺️ Roadmap

- [x] **v0.1.0**: plan, data sources, structure
- [ ] **v0.2.0**: data jobs and the first snapshots in `data/`
- [ ] **v0.3.0**: the main screens in Polish and English
- [ ] **v0.4.0**: accessibility pass, tests, SEO
- [ ] **v1.0.0**: public launch at [rollcall.dawidolko.pl](https://rollcall.dawidolko.pl)

## 🔗 Related Projects

- **[Verifirm](https://verifirm.dawidolko.pl)**: check a company before you pay

## 💖 Support

Rollcall will be free, without ads and without tracking. If you want to help keep it running, you can support the work through [GitHub Sponsors](https://github.com/sponsors/dawidolko).

## 📄 License

MIT, see [LICENSE](LICENSE). The data belongs to its sources and is used under their terms listed above.

## 👨‍💻 Author

**Dawid Olko**: [dawidolko.pl](https://dawidolko.pl) · [GitHub](https://github.com/dawidolko)
