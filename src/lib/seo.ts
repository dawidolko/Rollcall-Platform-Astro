/*
 * Search snippet helpers: titles end with " · Rollcall" and stay within 60
 * characters, descriptions within 160. `clip` shortens long official titles at
 * a word boundary with an ellipsis, and `fitText` picks the longest wording
 * that still fits. `breadcrumbData` and `faqData` build JSON-LD from the same
 * values the page shows.
 */
import { SITE_URL } from './i18n';

export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 160;
export const TITLE_SUFFIX = ' · Rollcall';

export function clip(text: string, max: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  const base = space > max * 0.6 ? cut.slice(0, space) : cut;
  return `${base.replace(/[\s,.;:–—-]+$/, '')}…`;
}

export function fitText(options: string[], max: number, reserved = 0): string {
  return options.find((text) => text.length + reserved <= max) ?? options.at(-1) ?? '';
}

export function brandTitle(title: string): string {
  return `${clip(title, TITLE_MAX - TITLE_SUFFIX.length)}${TITLE_SUFFIX}`;
}

export interface Crumb {
  name: string;
  path: string;
}

export function breadcrumbData(trail: Crumb[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: new URL(crumb.path, SITE_URL).href,
    })),
  };
}

export function faqData(items: { q: string; a: string }[], locale: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: locale,
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
}
