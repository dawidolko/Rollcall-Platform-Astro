/*
 * Unit tests of the Polish and English dictionaries for source codes: group names, outcomes,
 * agenda titles, plural forms and pl-PL number formatting.
 */
import { describe, expect, it } from 'vitest';
import { tp } from '../src/lib/i18n';
import {
  capitalize,
  countryName,
  epOutcome,
  formatPercent,
  groupName,
  majorityTypeName,
  sejmOutcome,
  splitAgendaTitle,
  toneClass,
} from '../src/lib/names';

describe('names', () => {
  it('names European Parliament groups and countries in Polish', () => {
    expect(groupName('europarl', 'ECR', 'pl')).toBe(
      'Grupa Europejskich Konserwatystów i Reformatorów',
    );
    expect(groupName('europarl', 'NI', 'en')).toBe('Non-attached Members');
    expect(countryName('PL', 'pl')).toBe('Polska');
  });

  it('derives the Sejm outcome from the required number of votes', () => {
    expect(sejmOutcome(277, 135)).toBe('adopted');
    expect(sejmOutcome(19, 211)).toBe('rejected');
    expect(sejmOutcome(10, null)).toBeNull();
    expect(epOutcome('ADOPTED')).toBe('adopted');
    expect(epOutcome('LAPSED')).toBeNull();
    expect(majorityTypeName('ABSOLUTE_MAJORITY', 'pl')).toBe('większość bezwzględna');
  });

  it('splits the agenda point from a Sejm title', () => {
    expect(splitAgendaTitle('Pkt. 43 Zmiany w składach komisji')).toEqual({
      point: '43',
      text: 'Zmiany w składach komisji',
    });
    expect(capitalize('głosowanie nad całością projektu.')).toBe(
      'Głosowanie nad całością projektu',
    );
  });

  it('formats numbers and plurals for Polish', () => {
    expect(formatPercent(33.7, 'pl').replace(/\s/g, ' ')).toBe('33,7%');
    expect(tp('pl', 'stats.meetings', 4)).toBe('4 posiedzenia plenarne');
    expect(tp('pl', 'stats.meetings', 5)).toBe('5 posiedzeń plenarnych');
    expect(tp('pl', 'stats.groups', 1)).toBe('1 grupa polityczna');
    expect(toneClass('sejm', 'niez.')).toBe('tone-none');
  });
});
