/*
 * Generates sitemap.xml listing all static bilingual pages (home, directories, MPs, MEPs
 * and roll-call votes) with hreflang alternate links.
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
  const routes = [
    '',
    'sejm',
    'sejm/votes',
    'europarl',
    'europarl/votes',
    'about',
    'sources',
    'accessibility',
    ...sejm.members.map((m) => `sejm/mp/${m.slug}`),
    ...sejm.votes.map((v) => `sejm/votes/${v.id}`),
    ...ep.members.map((m) => `europarl/mep/${m.slug}`),
    ...ep.votes.map((v) => `europarl/votes/${v.id}`),
  ];

  const urls = routes.flatMap((route) => {
    const suffix = route ? `${route}/` : '';
    const plHref = escapeXml(`${SITE_URL}/pl/${suffix}`);
    const enHref = escapeXml(`${SITE_URL}/en/${suffix}`);
    return [plHref, enHref].map(
      (loc) =>
        `  <url>\n    <loc>${loc}</loc>\n    <xhtml:link rel="alternate" hreflang="pl" href="${plHref}" />\n    <xhtml:link rel="alternate" hreflang="en" href="${enHref}" />\n  </url>`,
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
