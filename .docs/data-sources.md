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
