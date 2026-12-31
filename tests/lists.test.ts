/*
 * Unit tests of the list helpers: search without Polish letters, the compact ballot text, the
 * ballots of every Sejm and European Parliament vote against the published totals, and the
 * club options of the filters.
 */
import { describe, expect, it } from 'vitest';
import en from '../lang/en.json';
import pl from '../lang/pl.json';
import { ballotsOfVote } from '../src/lib/ballots';
import { packBallot, unpackBallots } from '../src/lib/ballotText';
import { loadEpData, loadSejmData } from '../src/lib/data';
import { clubOptions } from '../src/lib/labels';
import { splitAgendaTitle } from '../src/lib/names';
import { fold, matcher } from '../src/lib/search';

describe('search', () => {
  it('ignores accents, case and the Polish l with stroke', () => {
    expect(fold('Łódź Świętochłowska')).toBe('lodz swietochlowska');
    expect(matcher('wisniewska')('Jadwiga Wiśniewska')).toBe(true);
    expect(matcher('ŻÓŁĆ')('zolc')).toBe(true);
  });

  it('needs every word, in any order, and matches all rows when empty', () => {
    expect(matcher('nowak ko')('Anna Nowak KO Kraków')).toBe(true);
    expect(matcher('ko nowak')('Anna Nowak PiS')).toBe(false);
    expect(matcher('   ')('anything')).toBe(true);
  });
});

describe('ballots', () => {
  it('reads back what it packs and treats an unknown vote as absent', () => {
    const text = [
      packBallot('KO', 'YES', '1-a', 'Jan A'),
      packBallot('PiS', 'VOTE_INVALID', '', 'Ewa B'),
    ].join('\n');
    expect(unpackBallots(text)).toEqual([
      { key: 0, club: 'KO', ballot: 'yes', slug: '1-a', name: 'Jan A' },
      { key: 1, club: 'PiS', ballot: 'absent', slug: '', name: 'Ewa B' },
    ]);
    expect(unpackBallots('')).toEqual([]);
  });

  it('agrees with the totals of the vote and links only to existing profiles', () => {
    const sejm = loadSejmData();
    const ep = loadEpData();
    const slugs = new Set([...sejm.members, ...ep.members].map((member) => member.slug));
    const count = (rows: ReturnType<typeof unpackBallots>, ballot: string) =>
      rows.filter((row) => row.ballot === ballot).length;
    for (const vote of sejm.votes.slice(0, 20)) {
      const rows = unpackBallots(ballotsOfVote('sejm', `sitting-${vote.sitting}`, vote.id));
      expect([count(rows, 'yes'), count(rows, 'no'), count(rows, 'abstain')]).toEqual([
        vote.yes,
        vote.no,
        vote.abstain,
      ]);
      expect(rows.every((row) => row.slug === '' || slugs.has(row.slug))).toBe(true);
    }
    for (const vote of ep.votes.slice(0, 20)) {
      const rows = unpackBallots(ballotsOfVote('europarl', `meeting-${vote.meetingId}`, vote.id));
      expect([count(rows, 'yes'), count(rows, 'no'), count(rows, 'abstain')]).toEqual([
        vote.plYes,
        vote.plNo,
        vote.plAbstain,
      ]);
      expect(rows.every((row) => slugs.has(row.slug))).toBe(true);
    }
  });

  it('returns no rows for a vote or a file that does not exist', () => {
    expect(ballotsOfVote('sejm', 'sitting-0', '0-1')).toBe('');
  });
});

describe('filter options', () => {
  it('lists the largest club first with its full name and leaves out an empty count', () => {
    const options = clubOptions(
      'sejm',
      [{ club: 'KO' }, { club: 'PiS' }, { club: 'PiS' }, { club: 'Old', active: false }],
      'pl',
    );
    expect(options.map((option) => [option.value, option.count])).toEqual([
      ['PiS', 2],
      ['KO', 1],
      ['Old', undefined],
    ]);
    expect(options[0].hint).toBe('Klub Parlamentarny Prawo i Sprawiedliwość');
  });
});

describe('visible texts', () => {
  it('drops a conjunction the source leaves hanging before a closing bracket', () => {
    expect(splitAgendaTitle('Pkt. 8 Sprawozdanie (druki nr 2697, 3440 i )').text).toBe(
      'Sprawozdanie (druki nr 2697, 3440)',
    );
    expect(splitAgendaTitle('Sprawozdanie (druki nr 1 i 2)').text).toBe(
      'Sprawozdanie (druki nr 1 i 2)',
    );
  });

  it('has no em dash in either language', () => {
    for (const texts of [pl, en]) {
      expect(Object.values(texts).filter((text) => text.includes('—'))).toEqual([]);
    }
  });
});
