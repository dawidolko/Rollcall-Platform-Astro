/*
 * Fetches official Polish Sejm term 10 data (clubs, MPs, sittings and roll-call votes)
 * from api.sejm.gov.pl and writes compact snapshots into data/sejm/ and public/data/sejm/.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import {
  aggregateMemberStats,
  assertShape,
  computeVoteBreakdown,
  memberSlug,
  normalizeVote,
} from './lib/stats.mjs';

const BASE_URL = 'https://api.sejm.gov.pl/sejm/term10';
const USER_AGENT = 'Rollcall/1.0 (+https://github.com/dawidolko/Rollcall-Platform-Astro)';
const CONCURRENCY = 6;
const SITTINGS_TO_FETCH = Number(process.env.SEJM_SITTINGS ?? '2');
const MAX_VOTES_PER_SITTING = Number(process.env.SEJM_MAX_VOTES_PER_SITTING ?? '150');

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'User-Agent': USER_AGENT,
    },
    signal: AbortSignal.timeout(25_000),
  });
  if (!response.ok) {
    throw new Error(`Sejm API ${response.status} for ${url}`);
  }
  return response.json();
}

async function mapConcurrent(items, limit, worker) {
  const results = new Array(items.length);
  let cursor = 0;
  async function run() {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await worker(items[index], index);
    }
  }
  const workers = Array.from({ length: Math.min(limit, items.length) }, () => run());
  await Promise.all(workers);
  return results;
}

function writeJson(filePath, value) {
  writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

async function main() {
  const dataDir = resolve('data/sejm');
  const publicDir = resolve('public/data/sejm');
  mkdirSync(dataDir, { recursive: true });
  mkdirSync(publicDir, { recursive: true });

  const [rawClubs, rawMembers, rawVotings] = await Promise.all([
    fetchJson(`${BASE_URL}/clubs`),
    fetchJson(`${BASE_URL}/MP`),
    fetchJson(`${BASE_URL}/votings`),
  ]);

  assertShape(Array.isArray(rawClubs) && rawClubs.length > 0, 'clubs must be a non-empty array');
  assertShape(Array.isArray(rawMembers) && rawMembers.length > 0, 'MP must be a non-empty array');
  assertShape(
    Array.isArray(rawVotings) && rawVotings.length > 0,
    'votings must be a non-empty array',
  );

  const uniqueProceedings = [...new Set(rawVotings.map((item) => item.proceeding))]
    .filter((num) => Number.isInteger(num) && num > 0)
    .sort((a, b) => b - a);
  const selectedProceedings = uniqueProceedings.slice(0, SITTINGS_TO_FETCH);
  const totalVotesInTerm = rawVotings.reduce(
    (sum, item) => sum + (Number(item.votingsNum) || 0),
    0,
  );

  const sittingLists = await mapConcurrent(selectedProceedings, CONCURRENCY, async (sitting) => {
    const list = await fetchJson(`${BASE_URL}/votings/${sitting}`);
    assertShape(Array.isArray(list), `votings/${sitting} must be an array`);
    return { sitting, list };
  });

  const voteTargets = [];
  for (const { sitting, list } of sittingLists) {
    const electronic = list
      .filter((item) => item.kind === 'ELECTRONIC' && Number.isInteger(item.votingNumber))
      .sort((a, b) => b.votingNumber - a.votingNumber)
      .slice(0, MAX_VOTES_PER_SITTING);
    for (const item of electronic) {
      voteTargets.push({ sitting, votingNumber: item.votingNumber });
    }
  }

  const rawDetails = await mapConcurrent(voteTargets, CONCURRENCY, async (target) => {
    const detail = await fetchJson(`${BASE_URL}/votings/${target.sitting}/${target.votingNumber}`);
    assertShape(
      detail && typeof detail === 'object' && Array.isArray(detail.votes),
      `vote ${target.sitting}/${target.votingNumber} must include votes array`,
    );
    return detail;
  });

  const voteRecordsForStats = [];
  const voteSummaries = [];
  const perSittingBallots = new Map();

  for (const detail of rawDetails) {
    const id = `${detail.sitting}-${detail.votingNumber}`;
    const ballots = detail.votes.map((entry) => ({
      memberId: entry.MP,
      name: `${entry.firstName} ${entry.lastName}`.trim(),
      club: entry.club || 'niez.',
      vote: normalizeVote(entry.vote),
    }));
    const breakdown = computeVoteBreakdown(ballots);
    const pdfLink = Array.isArray(detail.links)
      ? (detail.links.find((link) => link.rel === 'pdf')?.href ?? null)
      : null;

    voteRecordsForStats.push({
      id,
      date: detail.date,
      topic: detail.topic || detail.title,
      topicEn: null,
      ballots,
    });

    voteSummaries.push({
      id,
      sitting: detail.sitting,
      votingNumber: detail.votingNumber,
      date: detail.date,
      title: detail.title,
      topic: detail.topic || detail.title,
      yes: Number(detail.yes) || 0,
      no: Number(detail.no) || 0,
      abstain: Number(detail.abstain) || 0,
      notParticipating: Number(detail.notParticipating) || 0,
      totalVoted: Number(detail.totalVoted) || 0,
      majorityType: detail.majorityType ?? null,
      majorityVotes: detail.majorityVotes ?? null,
      pdfUrl: pdfLink,
      byClub: breakdown,
    });

    let sittingMap = perSittingBallots.get(detail.sitting);
    if (!sittingMap) {
      sittingMap = {};
      perSittingBallots.set(detail.sitting, sittingMap);
    }
    sittingMap[id] = ballots.map((entry) => [entry.memberId, entry.name, entry.club, entry.vote]);
  }

  voteSummaries.sort((a, b) => b.date.localeCompare(a.date) || b.votingNumber - a.votingNumber);

  const memberStats = aggregateMemberStats(
    rawMembers.map((member) => member.id),
    voteRecordsForStats,
    30,
  );

  const members = rawMembers
    .map((member) => {
      const stat = memberStats.get(String(member.id));
      return {
        id: member.id,
        slug: memberSlug(member.id, member.firstName, member.lastName),
        firstName: member.firstName,
        lastName: member.lastName,
        fullName: member.firstLastName || `${member.firstName} ${member.lastName}`,
        club: member.club || 'niez.',
        active: Boolean(member.active),
        districtNum: member.districtNum ?? null,
        districtName: member.districtName ?? null,
        voivodeship: member.voivodeship ?? null,
        profession: member.profession ?? null,
        numberOfVotes: member.numberOfVotes ?? null,
        oathDate: member.oathDate ?? null,
        stats: {
          votesCast: stat?.votesCast ?? 0,
          votesEligible: stat?.votesEligible ?? 0,
          votesWithClub: stat?.votesWithClub ?? 0,
          votesAgainstClub: stat?.votesAgainstClub ?? 0,
          attendancePct: stat?.attendancePct ?? null,
          rebellionPct: stat?.rebellionPct ?? null,
        },
        recentVotes: stat?.recentVotes ?? [],
      };
    })
    .sort((a, b) => a.lastName.localeCompare(b.lastName, 'pl'));

  const activeByClub = new Map();
  for (const member of members) {
    if (!member.active) continue;
    activeByClub.set(member.club, (activeByClub.get(member.club) ?? 0) + 1);
  }

  const clubs = rawClubs
    .map((club) => ({
      id: club.id,
      name: club.name || club.id,
      membersCount: activeByClub.get(club.id) ?? (Number(club.membersCount) || 0),
    }))
    .sort((a, b) => b.membersCount - a.membersCount || a.id.localeCompare(b.id));

  const updatedAt = new Date().toISOString();
  const meta = {
    source: 'Sejm API (api.sejm.gov.pl)',
    sourceUrl: 'https://api.sejm.gov.pl/',
    term: 10,
    updatedAt,
    totalSittings: uniqueProceedings.length,
    fetchedSittings: selectedProceedings,
    totalMembers: members.length,
    activeMembers: members.filter((member) => member.active).length,
    totalVotesInTerm,
    fetchedVotes: voteSummaries.length,
  };

  writeJson(join(dataDir, 'meta.json'), meta);
  writeJson(join(dataDir, 'clubs.json'), clubs);
  writeJson(join(dataDir, 'members.json'), members);
  writeJson(join(dataDir, 'votes.json'), voteSummaries);

  for (const [sitting, ballotsByVote] of perSittingBallots.entries()) {
    writeJson(join(publicDir, `sitting-${sitting}.json`), {
      sitting,
      updatedAt,
      columns: ['memberId', 'name', 'club', 'vote'],
      votes: ballotsByVote,
    });
  }

  console.log(
    `Sejm snapshot written: ${members.length} MPs, ${clubs.length} clubs, ${voteSummaries.length} votes across proceedings ${selectedProceedings.join(', ')}.`,
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
