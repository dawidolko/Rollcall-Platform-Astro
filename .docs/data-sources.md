# Data sources

Checked on 2026-11-30. Each source is checked again before v1.0.0: the endpoint, the rate limits, the terms and the attribution text.

| Source                               | What it gives                                | Access         | Terms                       |
| ------------------------------------ | -------------------------------------------- | -------------- | --------------------------- |
| Sejm API                             | MPs, clubs, sittings, votes, interpellations | Public, no key | Public information          |
| European Parliament Open Data Portal | MEPs, plenary sittings, votes                | Public, no key | Free reuse with attribution |

Refresh: daily.

## Rules

- A source that needs a key is called only by a job, never by the browser.
- Each job stays well inside the source's free limits and caches what it can.
- Each screen shows the source's attribution and the time of the last update.

## Language of the data

- Sejm API: Polish only. Agenda titles (`title`, with the `Pkt. N` agenda point split off in the UI) and the item voted on (`topic`) are shown as published; the English pages show the same Polish text.
- European Parliament: `/meetings/{id}/decisions` gives each roll call with a reference label (`activity_label`, e.g. `A10-0275/2026 - Barry Andrews - Wniosek Komisji do Rady`); `/meetings/{id}/vote-results` gives the agenda item each roll call belongs to, with the title in every official language. The job stores both in Polish and English (`topicPl`/`topicEn`, `subjectPl`/`subjectEn`); the Polish pages show only the Polish texts.
- Codes the sources return (political groups, Sejm clubs, country, majority type, outcome) are translated by the dictionaries in `src/lib/names.ts`; Sejm club full names come from the Sejm API (`clubs.json`).
- Dates, numbers, percentages and plural forms use `pl-PL` on the Polish pages (`Intl.DateTimeFormat`, `Intl.NumberFormat`, `Intl.PluralRules`).

## Images

- Sejm chamber: Piotr Waglowski (VaGla), public domain, Wikimedia Commons.
- European Parliament hemicycle: European Parliament (Laia Ros), © European Union 2023, source: EP, CC BY 2.0, Wikimedia Commons. Credited on the Sources page and in `public/credits.json`.
