/*
 * Typed data loaders for committed Sejm and European Parliament JSON snapshots under data/.
 * Missing snapshot files return null metadata and empty arrays so the UI can clearly label
 * an unconnected source without inventing placeholder records.
 */
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export interface MemberStats {
  votesCast: number;
  votesEligible: number;
  votesWithClub: number;
  votesAgainstClub: number;
  attendancePct: number | null;
  rebellionPct: number | null;
}

export interface MemberRecentVote {
  voteId: string;
  date: string;
  topic: string;
  topicEn: string | null;
  vote: 'YES' | 'NO' | 'ABSTAIN' | 'ABSENT';
  clubAtVote: string;
  clubMajority: 'YES' | 'NO' | 'ABSTAIN' | null;
  againstClub: boolean;
}

export interface SejmMember {
  id: number;
  slug: string;
  firstName: string;
  lastName: string;
  fullName: string;
  club: string;
  active: boolean;
  districtNum: number | null;
  districtName: string | null;
  voivodeship: string | null;
  profession: string | null;
  numberOfVotes: number | null;
  oathDate: string | null;
  stats: MemberStats;
  recentVotes: MemberRecentVote[];
}

export interface ClubBreakdownRow {
  club: string;
  yes: number;
  no: number;
  abstain: number;
  absent: number;
  total: number;
  majority: 'YES' | 'NO' | 'ABSTAIN' | null;
}

export interface SejmVote {
  id: string;
  sitting: number;
  votingNumber: number;
  date: string;
  title: string;
  topic: string;
  yes: number;
  no: number;
  abstain: number;
  notParticipating: number;
  totalVoted: number;
  majorityType: string | null;
  majorityVotes: number | null;
  pdfUrl: string | null;
  byClub: ClubBreakdownRow[];
}

export interface SejmClub {
  id: string;
  name: string;
  membersCount: number;
}

export interface SejmMeta {
  source: string;
  sourceUrl: string;
  term: number;
  updatedAt: string;
  totalSittings: number;
  fetchedSittings: number[];
  totalMembers: number;
  activeMembers: number;
  totalVotesInTerm: number;
  fetchedVotes: number;
}

export interface EpMember {
  id: string;
  slug: string;
  firstName: string;
  lastName: string;
  fullName: string;
  group: string;
  country: string;
  profileUrl: string;
  stats: MemberStats;
  recentVotes: MemberRecentVote[];
}

export interface EpVote {
  id: string;
  meetingId: string;
  date: string;
  topicPl: string;
  topicEn: string;
  outcome: string | null;
  yes: number;
  no: number;
  abstain: number;
  plYes: number;
  plNo: number;
  plAbstain: number;
  plAbsent: number;
  sourceUrl: string;
  byClub: ClubBreakdownRow[];
}

export interface EpGroup {
  id: string;
  membersCount: number;
}

export interface EpMeta {
  source: string;
  sourceUrl: string;
  country: string;
  updatedAt: string;
  fetchedMeetings: string[];
  totalMembers: number;
  fetchedVotes: number;
}

function readJsonOr<T>(relativePath: string, fallback: T): T {
  const fullPath = resolve(relativePath);
  if (!existsSync(fullPath)) return fallback;
  const raw = readFileSync(fullPath, 'utf8').replace(/^\uFEFF/, '');
  return JSON.parse(raw) as T;
}

export function loadSejmData() {
  return {
    meta: readJsonOr<SejmMeta | null>('data/sejm/meta.json', null),
    clubs: readJsonOr<SejmClub[]>('data/sejm/clubs.json', []),
    members: readJsonOr<SejmMember[]>('data/sejm/members.json', []),
    votes: readJsonOr<SejmVote[]>('data/sejm/votes.json', []),
  };
}

export function loadEpData() {
  return {
    meta: readJsonOr<EpMeta | null>('data/europarl/meta.json', null),
    groups: readJsonOr<EpGroup[]>('data/europarl/groups.json', []),
    members: readJsonOr<EpMember[]>('data/europarl/members.json', []),
    votes: readJsonOr<EpVote[]>('data/europarl/votes.json', []),
  };
}
