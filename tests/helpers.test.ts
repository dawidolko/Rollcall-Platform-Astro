/*
 * Unit tests for data helpers (safe hrefs, staleness, per-day counts, result shares),
 * the pagination window, and a check that every dictionary key is used in the source.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import en from '../lang/en.json';
import { ballotShare, isStale, safeHttpUrl, votesPerDay } from '../src/lib/data';
import { pageWindow } from '../src/lib/listState';

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? sourceFiles(full) : [full];
  });
}

describe('data helpers', () => {
  it('accepts only https links on allowed hosts', () => {
    expect(safeHttpUrl('https://www.sejm.gov.pl/a.pdf', ['sejm.gov.pl'])).toBe(
      'https://www.sejm.gov.pl/a.pdf',
    );
    expect(safeHttpUrl('http://www.sejm.gov.pl/a.pdf', ['sejm.gov.pl'])).toBeNull();
    expect(safeHttpUrl('javascript:alert(1)', ['sejm.gov.pl'])).toBeNull();
    expect(safeHttpUrl('https://evil-sejm.gov.pl.example.com/', ['sejm.gov.pl'])).toBeNull();
    expect(safeHttpUrl(null, ['sejm.gov.pl'])).toBeNull();
  });

  it('marks a snapshot older than three days as stale', () => {
    const now = new Date('2026-12-10T12:00:00Z');
    expect(isStale('2026-12-09T12:00:00Z', now)).toBe(false);
    expect(isStale('2026-12-05T12:00:00Z', now)).toBe(true);
    expect(isStale(null, now)).toBe(true);
    expect(isStale('not a date', now)).toBe(true);
  });

  it('counts votes per day and computes result shares', () => {
    expect(
      votesPerDay([
        { date: '2026-11-05T10:00:00' },
        { date: '2026-11-05T11:00:00' },
        { date: '2026-11-06T09:00:00' },
      ]),
    ).toEqual([
      ['2026-11-05', 2],
      ['2026-11-06', 1],
    ]);
    expect(ballotShare(1, 1, 2)).toEqual([25, 25, 50]);
    expect(ballotShare(0, 0, 0)).toEqual([0, 0, 0]);
  });
});

describe('pagination window', () => {
  it('lists every page when there are few and elides the middle when many', () => {
    expect(pageWindow(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(pageWindow(10, 20)).toEqual([1, null, 9, 10, 11, null, 20]);
    expect(pageWindow(1, 20)).toEqual([1, 2, null, 20]);
  });
});

describe('dictionary usage', () => {
  it('uses every dictionary key somewhere in src/', () => {
    const text = sourceFiles('src')
      .map((file) => readFileSync(file, 'utf8'))
      .join('\n');
    const unused = Object.keys(en).filter((key) => {
      if (text.includes(`'${key}'`) || text.includes(`"${key}"`)) return false;
      const dynamic = key.replace(/\d+$/, '');
      return !(dynamic !== key && text.includes(`${dynamic}\${`));
    });
    expect(unused).toEqual([]);
  });
});
