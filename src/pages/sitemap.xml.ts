/*
 * Generates sitemap.xml listing all static bilingual pages (home, directories, MPs, MEPs
 * and roll-call votes) with hreflang alternate links and x-default. The lastmod of a page
 * is the update time of the snapshot it shows (Sejm or European Parliament); the about,
 * sources and accessibility pages take the later of the two.
 */
import { loadEpData, loadSejmData } from '../lib/data';
import { SITE_URL } from '../lib/i18n';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function GET() {
  const sejm = loadSejmData();
  const ep = loadEpData();
  const sejmDate = (sejm.meta?.updatedAt ?? '').slice(0, 10);
  const epDate = (ep.meta?.updatedAt ?? '').slice(0, 10);
  const latest = [sejmDate, epDate].sort().at(-1) ?? '';
  const routes: Array<[string, string]> = [
    ['', latest],
    ['sejm', sejmDate],
    ['sejm/votes', sejmDate],
    ['europarl', epDate],
    ['europarl/votes', epDate],
    ['about', latest],
    ['sources', latest],
    ['accessibility', latest],
    ...sejm.members.map((m): [string, string] => [`sejm/mp/${m.slug}`, sejmDate]),
    ...sejm.votes.map((v): [string, string] => [`sejm/votes/${v.id}`, sejmDate]),
    ...ep.members.map((m): [string, string] => [`europarl/mep/${m.slug}`, epDate]),
    ...ep.votes.map((v): [string, string] => [`europarl/votes/${v.id}`, epDate]),
  ];

  const urls = routes.flatMap(([route, lastmod]) => {
    const suffix = route ? `${route}/` : '';
    const plHref = escapeXml(`${SITE_URL}/pl/${suffix}`);
    const enHref = escapeXml(`${SITE_URL}/en/${suffix}`);
    const modified = lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : '';
    return [plHref, enHref].map(
      (loc) =>
        `  <url>\n    <loc>${loc}</loc>${modified}\n    <xhtml:link rel="alternate" hreflang="pl" href="${plHref}" />\n    <xhtml:link rel="alternate" hreflang="en" href="${enHref}" />\n    <xhtml:link rel="alternate" hreflang="x-default" href="${plHref}" />\n  </url>`,
    );
  });

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
