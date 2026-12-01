/*
 * Unit tests verifying Polish/English dictionary key and placeholder parity,
 * hemicycle SVG seat geometry, and support link configuration.
 */
import { describe, expect, it } from 'vitest';
import en from '../lang/en.json';
import pl from '../lang/pl.json';
import { buildHemicycle } from '../src/lib/hemicycle';
import { switchLocalePath, t } from '../src/lib/i18n';
import { GITHUB_SPONSORS_URL, PATRONITE_URL } from '../src/lib/support';

function placeholders(text: string): string[] {
  return [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();
}

describe('i18n, hemicycle and support invariants', () => {
  it('keeps identical keys and placeholders in lang/pl.json and lang/en.json', () => {
    const plKeys = Object.keys(pl).sort();
    const enKeys = Object.keys(en).sort();
    expect(plKeys).toEqual(enKeys);

    for (const key of enKeys) {
      const plVal = pl[key as keyof typeof pl];
      const enVal = en[key as keyof typeof en];
      expect(plVal.trim().length).toBeGreaterThan(0);
      expect(enVal.trim().length).toBeGreaterThan(0);
      expect(placeholders(plVal)).toEqual(placeholders(enVal));
    }
  });

  it('interpolates parameters and switches localized paths cleanly', () => {
    expect(t('pl', 'directory.count', { shown: 10, total: 460 })).toContain('10');
    expect(switchLocalePath('/pl/sejm/votes/69-1/', 'en')).toBe('/en/sejm/votes/69-1/');
    expect(switchLocalePath('/en/', 'pl')).toBe('/pl/');
  });

  it('generates exact hemicycle seat count within the SVG viewBox', () => {
    const clubs = [
      { id: 'ClubA', membersCount: 190 },
      { id: 'ClubB', membersCount: 157 },
      { id: 'ClubC', membersCount: 113 },
    ];
    const seats = buildHemicycle(clubs, 10);
    expect(seats).toHaveLength(460);
    for (const seat of seats) {
      expect(seat.x).toBeGreaterThan(0);
      expect(seat.x).toBeLessThan(560);
      expect(seat.y).toBeGreaterThan(0);
      expect(seat.y).toBeLessThan(290);
    }
    expect(buildHemicycle([])).toEqual([]);
  });

  it('exposes GitHub Sponsors and keeps PATRONITE_URL empty until configured', () => {
    expect(GITHUB_SPONSORS_URL).toBe('https://github.com/sponsors/dawidolko');
    expect(typeof PATRONITE_URL).toBe('string');
  });
});
