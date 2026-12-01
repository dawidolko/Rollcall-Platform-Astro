/*
 * Unit tests for parliamentary voting statistics, club-majority calculations,
 * shape validation, and Polish diacritic slugification in scripts/fetch/lib/stats.mjs.
 */
import { describe, expect, it } from 'vitest';
import {
  aggregateMemberStats,
  assertShape,
  computeClubMajority,
  computeVoteBreakdown,
  memberSlug,
  normalizeVote,
} from '../scripts/fetch/lib/stats.mjs';

describe('stats helpers', () => {
  it('normalizes Sejm and European Parliament vote strings', () => {
    expect(normalizeVote('YES')).toBe('YES');
    expect(normalizeVote('favor')).toBe('YES');
    expect(normalizeVote('against')).toBe('NO');
    expect(normalizeVote('ABSTENTION')).toBe('ABSTAIN');
    expect(normalizeVote('ABSENT')).toBe('ABSENT');
    expect(normalizeVote('')).toBe('ABSENT');
  });

  it('computes club majorities and returns null on ties', () => {
    const majorities = computeClubMajority([
      { memberId: 1, club: 'A', vote: 'YES' },
      { memberId: 2, club: 'A', vote: 'YES' },
      { memberId: 3, club: 'A', vote: 'NO' },
      { memberId: 4, club: 'B', vote: 'YES' },
      { memberId: 5, club: 'B', vote: 'NO' },
      { memberId: 6, club: 'C', vote: 'ABSENT' },
    ]);
    expect(majorities.get('A')).toBe('YES');
    expect(majorities.get('B')).toBeNull();
    expect(majorities.get('C')).toBeUndefined();
  });

  it('aggregates attendance and rebellion using each member club at the time of each vote', () => {
    const votes = [
      {
        id: '69-1',
        date: '2026-11-17T10:00:00',
        topic: 'Vote 1',
        ballots: [
          { memberId: 1, club: 'ClubA', vote: 'YES' },
          { memberId: 2, club: 'ClubA', vote: 'YES' },
          { memberId: 3, club: 'ClubA', vote: 'NO' },
        ],
      },
      {
        id: '69-2',
        date: '2026-11-18T10:00:00',
        topic: 'Vote 2',
        ballots: [
          { memberId: 1, club: 'ClubB', vote: 'NO' },
          { memberId: 2, club: 'ClubA', vote: 'ABSENT' },
          { memberId: 3, club: 'ClubB', vote: 'YES' },
          { memberId: 4, club: 'ClubB', vote: 'NO' },
        ],
      },
    ];

    const stats = aggregateMemberStats([1, 2, 3, 99], votes);
    expect(stats.get('1')).toMatchObject({
      votesCast: 2,
      votesEligible: 2,
      attendancePct: 100,
      votesWithClub: 2,
      votesAgainstClub: 0,
      rebellionPct: 0,
    });
    expect(stats.get('3')).toMatchObject({
      votesCast: 2,
      votesEligible: 2,
      attendancePct: 100,
      votesWithClub: 0,
      votesAgainstClub: 2,
      rebellionPct: 100,
    });
    expect(stats.get('2')?.attendancePct).toBe(50);
    expect(stats.get('99')?.attendancePct).toBeNull();
    expect(stats.get('99')?.rebellionPct).toBeNull();
  });

  it('builds deterministic club breakdown and Polish-safe slugs', () => {
    const breakdown = computeVoteBreakdown([
      { memberId: 1, club: 'Beta', vote: 'YES' },
      { memberId: 2, club: 'Alpha', vote: 'NO' },
      { memberId: 3, club: 'Alpha', vote: 'NO' },
    ]);
    expect(breakdown[0]).toMatchObject({ club: 'Alpha', no: 2, total: 2, majority: 'NO' });
    expect(breakdown[1]).toMatchObject({ club: 'Beta', yes: 1, total: 1, majority: 'YES' });
    expect(memberSlug(42, 'Łukasz', 'Żółć-Świerk')).toBe('42-lukasz-zolc-swierk');
    expect(() => assertShape(false, 'bad payload')).toThrow(/Upstream data shape error/);
  });
});
