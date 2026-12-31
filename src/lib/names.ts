/*
 * Polish and English dictionaries for the enumerated values the sources return as codes:
 * European Parliament political groups, Sejm clubs (full names from the Sejm API snapshot),
 * countries, majority types and vote outcomes. Also assigns each club or group a stable
 * colour slot (.tone-0 … .tone-11, setting --tone) from a muted palette that copies no party branding,
 * and formats numbers and percentages for the active locale. Agenda titles lose their item
 * number and a conjunction the source leaves hanging before a closing bracket.
 */
import clubs from '../../data/sejm/clubs.json';
import type { Locale } from './i18n';

type Pair = { pl: string; en: string };

const EP_GROUPS: Record<string, Pair> = {
  PPE: {
    pl: 'Grupa Europejskiej Partii Ludowej (Chrześcijańscy Demokraci)',
    en: "Group of the European People's Party (Christian Democrats)",
  },
  'S&D': {
    pl: 'Grupa Postępowego Sojuszu Socjalistów i Demokratów',
    en: 'Group of the Progressive Alliance of Socialists and Democrats',
  },
  ECR: {
    pl: 'Grupa Europejskich Konserwatystów i Reformatorów',
    en: 'European Conservatives and Reformists Group',
  },
  PfE: { pl: 'Grupa Patrioci dla Europy', en: 'Patriots for Europe Group' },
  ESN: { pl: 'Grupa Europa Suwerennych Narodów', en: 'Europe of Sovereign Nations Group' },
  Renew: { pl: 'Grupa Odnówmy Europę', en: 'Renew Europe Group' },
  'Verts/ALE': {
    pl: 'Grupa Zielonych / Wolne Przymierze Europejskie',
    en: 'Group of the Greens/European Free Alliance',
  },
  'The Left': {
    pl: 'Lewica w Parlamencie Europejskim – GUE/NGL',
    en: 'The Left in the European Parliament – GUE/NGL',
  },
  NI: { pl: 'Posłowie niezrzeszeni', en: 'Non-attached Members' },
};

const EP_GROUP_ORDER = ['PPE', 'ECR', 'PfE', 'S&D', 'ESN', 'Renew', 'Verts/ALE', 'The Left'];

const COUNTRIES: Record<string, Pair> = {
  PL: { pl: 'Polska', en: 'Poland' },
};

const MAJORITY_TYPES: Record<string, Pair> = {
  SIMPLE_MAJORITY: { pl: 'większość zwykła', en: 'simple majority' },
  ABSOLUTE_MAJORITY: { pl: 'większość bezwzględna', en: 'absolute majority' },
  STATUTORY_MAJORITY: {
    pl: 'bezwzględna większość ustawowej liczby posłów',
    en: 'absolute majority of the statutory number of MPs',
  },
  MAJORITY_THREE_FIFTHS: { pl: 'większość 3/5 głosów', en: 'three-fifths majority' },
  MAJORITY_TWO_THIRDS: { pl: 'większość 2/3 głosów', en: 'two-thirds majority' },
};

const SEJM_CLUB_NAMES = new Map(
  (clubs as Array<{ id: string; name: string }>).map((club) => [club.id, club.name]),
);
const SEJM_CLUB_ORDER = (clubs as Array<{ id: string }>).map((club) => club.id);
const UNAFFILIATED = new Set(['niez.', 'NI']);

export type Parliament = 'sejm' | 'europarl';
export type Outcome = 'adopted' | 'rejected' | null;

export function groupName(parliament: Parliament, id: string, locale: Locale): string {
  if (parliament === 'europarl') return EP_GROUPS[id]?.[locale] ?? id;
  if (id === 'niez.') return locale === 'pl' ? 'Posłowie niezrzeszeni' : 'Unaffiliated MPs';
  return SEJM_CLUB_NAMES.get(id) ?? id;
}

export function clubShort(id: string): string {
  return id.replace(/_/g, ' ');
}

export function clubTone(parliament: Parliament, id: string): number | 'none' {
  if (UNAFFILIATED.has(id)) return 'none';
  const order = parliament === 'europarl' ? EP_GROUP_ORDER : SEJM_CLUB_ORDER;
  const index = order.indexOf(id);
  return index === -1 ? 'none' : index % 12;
}

export function toneClass(parliament: Parliament, id: string): string {
  return `tone-${clubTone(parliament, id)}`;
}

export function countryName(code: string, locale: Locale): string {
  return COUNTRIES[code]?.[locale] ?? code;
}

export function majorityTypeName(code: string | null | undefined, locale: Locale): string | null {
  if (!code) return null;
  return MAJORITY_TYPES[code]?.[locale] ?? null;
}

export function sejmOutcome(yes: number, majorityVotes: number | null): Outcome {
  if (majorityVotes === null || !Number.isFinite(majorityVotes)) return null;
  return yes >= majorityVotes ? 'adopted' : 'rejected';
}

export function epOutcome(code: string | null | undefined): Outcome {
  if (code === 'ADOPTED') return 'adopted';
  if (code === 'REJECTED') return 'rejected';
  return null;
}

export function splitAgendaTitle(title: string): { point: string | null; text: string } {
  const clean = title.trim().replace(/\s+i\s*\)/g, ')');
  const match = /^Pkt\.?\s*(\d+[a-z]?)\.?\s+(.*)$/i.exec(clean);
  if (!match) return { point: null, text: clean };
  return { point: match[1], text: match[2] };
}

export function capitalize(text: string): string {
  const trimmed = text.trim().replace(/\.$/, '');
  return trimmed.charAt(0).toLocaleUpperCase('pl-PL') + trimmed.slice(1);
}

function intlLocale(locale: Locale) {
  return locale === 'pl' ? 'pl-PL' : 'en-GB';
}

export function formatNumber(value: number, locale: Locale, digits = 0): string {
  return new Intl.NumberFormat(intlLocale(locale), {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function formatPercent(value: number, locale: Locale, digits = 1): string {
  return new Intl.NumberFormat(intlLocale(locale), {
    style: 'percent',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value / 100);
}
