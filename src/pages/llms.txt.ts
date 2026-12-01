/*
 * Generates llms.txt summarizing Rollcall's purpose, official data sources, neutrality
 * rules and primary URLs for AI assistants and crawlers.
 */
import { loadEpData, loadSejmData } from '../lib/data';
import { SITE_URL } from '../lib/i18n';

export function GET() {
  const sejm = loadSejmData();
  const ep = loadEpData();
  const lines = [
    '# Rollcall',
    '',
    '> Official voting records of the Polish Sejm (Term 10) and Polish Members of the European Parliament. Neutral public record: no scores, no rankings, no commentary.',
    '',
    '## Main Pages',
    `- [Polish Home](${SITE_URL}/pl/)`,
    `- [English Home](${SITE_URL}/en/)`,
    `- [Sejm MPs (PL)](${SITE_URL}/pl/sejm/)`,
    `- [Sejm MPs (EN)](${SITE_URL}/en/sejm/)`,
    `- [Sejm Votes (PL)](${SITE_URL}/pl/sejm/votes/)`,
    `- [Polish MEPs (PL)](${SITE_URL}/pl/europarl/)`,
    `- [About and method](${SITE_URL}/en/about/)`,
    `- [Data sources and image credits](${SITE_URL}/en/sources/)`,
    `- [Accessibility statement](${SITE_URL}/en/accessibility/)`,
    `- [European Parliament Votes (PL)](${SITE_URL}/pl/europarl/votes/)`,
    '',
    '## Data Sources',
    `- [Sejm API](https://api.sejm.gov.pl/): ${sejm.meta?.totalMembers ?? 0} MPs, ${sejm.meta?.fetchedVotes ?? 0} votes in snapshot (updated ${sejm.meta?.updatedAt ?? 'not connected'}).`,
    `- [European Parliament Open Data Portal](https://data.europarl.europa.eu/): ${ep.meta?.totalMembers ?? 0} Polish MEPs, ${ep.meta?.fetchedVotes ?? 0} roll-call votes in snapshot (updated ${ep.meta?.updatedAt ?? 'not connected'}).`,
    '',
  ];
  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
