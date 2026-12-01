<p align="center">
  <a href="https://rollcall.dawidolko.pl/pl/"><img src="public/og-image.svg" alt="Rollcall — How your representatives actually vote: official records from the Polish Sejm and European Parliament" width="100%"></a>
</p>

# Rollcall

> 🏛️ **How your representatives actually vote**

**Rollcall** shows what representatives do, not what they say. For every member of the Polish Sejm (Term 10) and every Polish member of the European Parliament it lists their votes, attendance, how often they voted against their own group at the time of each vote, and full per-club breakdowns. Official records only — no scores, no rankings, no commentary.

[![Deploy](https://github.com/dawidolko/Rollcall-Platform-Astro/actions/workflows/deploy.yml/badge.svg)](https://github.com/dawidolko/Rollcall-Platform-Astro/actions/workflows/deploy.yml)
![Astro 5](https://img.shields.io/badge/Astro-5-2f3b52)
![Vue 3](https://img.shields.io/badge/Vue-3-42b883)
![Pagefind](https://img.shields.io/badge/Pagefind-1.3-2f3b52)
![WCAG 2.2 AA](https://img.shields.io/badge/WCAG%202.2-AA-16A34A)
![License](https://img.shields.io/badge/License-MIT-green)

**[Live site](https://rollcall.dawidolko.pl/pl/)** · [Screenshots](#️-screenshots) · [Getting started](#-getting-started)

---

## 🎯 Features

- **Find your representative** by name, club/group or constituency (499 Sejm MPs, 53 Polish MEPs)
- **Voting record**: official roll-call votes with by-club HTML breakdown and on-demand per-sitting member ballot lists
- **Attendance and independence**: snapshot attendance and votes against own group calculated using club membership at the time of each vote
- **Neutral by design**: official records only, identical treatment for every member and group
- **Bilingual & accessible**: Polish and English (`/pl/`, `/en/`), light and dark themes, WCAG 2.2 AA checked with axe-core

---

## 🖼️ Screenshots

| Home page — light theme                                          | Home page — dark theme                                         |
| ---------------------------------------------------------------- | -------------------------------------------------------------- |
| ![Rollcall home page in light theme](docs/readme/home-light.png) | ![Rollcall home page in dark theme](docs/readme/home-dark.png) |

---

## 📡 Data Sources

| Source                               | What it gives                             | Access         | Terms                       |
| ------------------------------------ | ----------------------------------------- | -------------- | --------------------------- |
| Sejm API (`api.sejm.gov.pl`)         | MPs, clubs, sittings, roll-call votes     | Public, no key | Public information          |
| European Parliament Open Data Portal | Polish MEPs, plenary sittings, roll calls | Public, no key | Free reuse with attribution |

Data refresh: **daily** via `.github/workflows/refresh-data.yml`. Every screen names its source and last update date.

---

## 🛠️ Getting Started

```bash
npm install
npm run fetch:all
npm run verify
npm run test:e2e
```

---

## 🎨 Design

A public record: warm archival paper and serif headings, the neutral hemicycle of the Sejm chamber (with a full tabular alternative), a sticky record-navigation sidebar, mobile menu drawer, back-to-top footer control, and no party colours dominating.

---

## 🔗 Related Projects

- **[Verifirm](https://verifirm.dawidolko.pl)**: check a company before you pay
- **[Skyboard](https://skyboard.dawidolko.pl)**: flights, delays and airports live

## 💖 Support

Rollcall is free, without ads and without tracking. If you want to help keep it running, you can support the work through [GitHub Sponsors](https://github.com/sponsors/dawidolko).

## 📄 License

MIT, see [LICENSE](LICENSE). Official data belongs to its respective public sources.

## 👨‍💻 Author

**Dawid Olko**: [dawidolko.pl](https://dawidolko.pl) · [GitHub](https://github.com/dawidolko)
