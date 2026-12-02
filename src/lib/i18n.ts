/*
 * Bilingual dictionary loader and translation helper for Polish (pl) and English (en).
 * All visible strings are sourced strictly from lang/pl.json and lang/en.json; tp() picks the
 * Polish or English plural form with Intl.PluralRules.
 */
import en from '../../lang/en.json';
import pl from '../../lang/pl.json';

export type Locale = 'pl' | 'en';
export type MessageKey = keyof typeof en;

export const LOCALES: readonly Locale[] = ['pl', 'en'];
export const SITE_URL = 'https://rollcall.dawidolko.pl';

const DICTIONARIES: Record<Locale, Record<MessageKey, string>> = { pl, en };

export function t(
  locale: Locale,
  key: MessageKey,
  params?: Record<string, string | number>,
): string {
  const template = DICTIONARIES[locale][key] ?? DICTIONARIES.en[key] ?? key;
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (_, token: string) =>
    Object.hasOwn(params, token) ? String(params[token]) : `{${token}}`,
  );
}

const PLURAL_KEYS = {
  'stats.groups': {
    one: 'stats.groups.one',
    few: 'stats.groups.few',
    many: 'stats.groups.many',
    other: 'stats.groups.other',
  },
  'stats.meetings': {
    one: 'stats.meetings.one',
    few: 'stats.meetings.few',
    many: 'stats.meetings.many',
    other: 'stats.meetings.other',
  },
} as const satisfies Record<string, Record<'one' | 'few' | 'many' | 'other', MessageKey>>;

export function tp(locale: Locale, base: keyof typeof PLURAL_KEYS, count: number): string {
  const rule = new Intl.PluralRules(locale === 'pl' ? 'pl-PL' : 'en-GB').select(count);
  const form = rule === 'one' || rule === 'few' || rule === 'many' ? rule : 'other';
  return t(locale, PLURAL_KEYS[base][form], { count });
}

export function alternateLocale(locale: Locale): Locale {
  return locale === 'pl' ? 'en' : 'pl';
}

export function localizedPath(locale: Locale, rest = ''): string {
  const clean = rest.replace(/^\/+|\/+$/g, '');
  return clean ? `/${locale}/${clean}/` : `/${locale}/`;
}

export function switchLocalePath(pathname: string, target: Locale): string {
  const stripped = pathname.replace(/^\/(pl|en)(?=\/|$)/, '');
  return localizedPath(target, stripped);
}

export function formatIsoDate(iso: string | null | undefined, locale: Locale): string {
  if (!iso) return '';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return new Intl.DateTimeFormat(locale === 'pl' ? 'pl-PL' : 'en-GB', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    timeZone: 'UTC',
  }).format(parsed);
}
