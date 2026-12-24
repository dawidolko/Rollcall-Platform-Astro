/*
 * Fetches official European Parliament Open Data (current Polish MEPs and recent plenary
 * roll-call votes) from data.europarl.europa.eu and writes compact snapshots into
 * data/europarl/ and public/data/europarl/. Each roll call also carries the agenda item it
 * belongs to (the Polish and English titles the Parliament publishes in vote-results).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import {
  aggregateMemberStats,
  assertShape,
  computeVoteBreakdown,
  memberSlug,
} from './lib/stats.mjs';

const BASE_URL = 'https://data.europarl.europa.eu/api/v2';
const USER_AGENT = 'Rollcall/1.0 (+https://github.com/dawidolko/Rollcall-Platform-Astro)';
const MEETINGS_TO_FETCH = Number(process.env.EP_MEETINGS ?? '5');

async function fetchJsonLd(pathAndQuery) {
  const separator = pathAndQuery.includes('?') ? '&' : '?';
  const url = `${BASE_URL}${pathAndQuery}${separator}format=application%2Fld%2Bjson`;
  // The API answers 500 for minutes at a time, so a failed call is tried again before the run gives up.
  for (let attempt = 1; ; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: {
          Accept: 'application/ld+json',
          'User-Agent': USER_AGENT,
        },
        signal: AbortSignal.timeout(30_000),
      });
      if (response.ok) return await response.json();
      const error = new Error(`European Parliament API ${response.status} for ${url}`);
      error.final = response.status < 500 && response.status !== 429;
      throw error;
    } catch (error) {
      if (error.final || attempt === 4) throw error;
      await new Promise((resolve) => setTimeout(resolve, 10_000 * attempt));
    }
  }
}

function writeJson(filePath, value) {
  writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

function personIdOf(ref) {
  const text = String(ref ?? '');
  const parts = text.split('/');
  return parts[parts.length - 1] || text;
}

function pickLabel(labelObj, lang) {
  if (!labelObj || typeof labelObj !== 'object') return '';
  return (
    labelObj[lang] ||
    labelObj.en ||
    labelObj.pl ||
    labelObj.mul ||
    labelObj.fr ||
    Object.values(labelObj)[0] ||
    ''
  );
}

async function fetchSubjects(meetingId) {
  const subjects = new Map();
  let payload;
  try {
    payload = await fetchJsonLd(`/meetings/${meetingId}/vote-results?limit=1000`);
  } catch (error) {
    console.log(`vote-results unavailable for ${meetingId}: ${error.message}`);
    return subjects;
  }
  for (const item of Array.isArray(payload?.data) ? payload.data : []) {
    const label = item.activity_label;
    if (!label || typeof label !== 'object') continue;
    const subject = {
      pl: String(label.pl || '').trim() || null,
      en: String(label.en || '').trim() || null,
    };
    if (!subject.pl && !subject.en) continue;
    subjects.set(item.activity_id || personIdOf(item.id), subject);
    for (const child of Array.isArray(item.consists_of) ? item.consists_of : []) {
      subjects.set(personIdOf(typeof child === 'string' ? child : child?.id), subject);
    }
  }
  return subjects;
}

async function main() {
  const dataDir = resolve('data/europarl');
  const publicDir = resolve('public/data/europarl');
  mkdirSync(dataDir, { recursive: true });
  mkdirSync(publicDir, { recursive: true });

  const mepsPayload = await fetchJsonLd(
    '/meps/show-current?country-of-representation=PL&limit=100',
  );
  assertShape(
    mepsPayload && Array.isArray(mepsPayload.data) && mepsPayload.data.length > 0,
    'meps/show-current must return a non-empty data array',
  );

  const mepById = new Map();
  for (const item of mepsPayload.data) {
    const id = String(item.identifier || personIdOf(item.id));
    mepById.set(id, {
      id,
      firstName: item.givenName || '',
      lastName: item.familyName || '',
      fullName: `${item.givenName || ''} ${item.familyName || ''}`.trim() || item.label || id,
      group: item['api:political-group'] || 'NI',
      country: item['api:country-of-representation'] || 'PL',
    });
  }

  const currentYear = new Date().getUTCFullYear();
  let meetingsPayload = await fetchJsonLd(`/meetings?year=${currentYear}&limit=100`);
  if (!Array.isArray(meetingsPayload?.data) || meetingsPayload.data.length === 0) {
    meetingsPayload = await fetchJsonLd(`/meetings?year=${currentYear - 1}&limit=100`);
  }
  assertShape(
    meetingsPayload && Array.isArray(meetingsPayload.data),
    'meetings must return a data array',
  );

  const plenaryMeetings = meetingsPayload.data
    .map((item) => item.activity_id || personIdOf(item.id))
    .filter((id) => /^MTG-PL-\d{4}-\d{2}-\d{2}$/.test(id))
    .sort((a, b) => b.localeCompare(a));

  const voteRecordsForStats = [];
  const voteSummaries = [];
  const fetchedMeetings = [];

  for (const meetingId of plenaryMeetings) {
    if (fetchedMeetings.length >= MEETINGS_TO_FETCH) break;
    let decisionsPayload;
    try {
      decisionsPayload = await fetchJsonLd(`/meetings/${meetingId}/decisions?limit=100`);
    } catch {
      continue;
    }
    const decisions = Array.isArray(decisionsPayload?.data) ? decisionsPayload.data : [];
    const rollCalls = decisions.filter(
      (item) =>
        Array.isArray(item.had_voter_favor) ||
        Array.isArray(item.had_voter_against) ||
        Array.isArray(item.had_voter_abstention),
    );
    if (rollCalls.length === 0) continue;

    fetchedMeetings.push(meetingId);
    const meetingBallots = {};
    const subjectByDecision = await fetchSubjects(meetingId);

    for (const decision of rollCalls) {
      const voteId = decision.activity_id || personIdOf(decision.id);
      const favorSet = new Set((decision.had_voter_favor ?? []).map(personIdOf));
      const againstSet = new Set((decision.had_voter_against ?? []).map(personIdOf));
      const abstainSet = new Set((decision.had_voter_abstention ?? []).map(personIdOf));

      const ballots = [];
      for (const mep of mepById.values()) {
        let vote = 'ABSENT';
        if (favorSet.has(mep.id)) vote = 'YES';
        else if (againstSet.has(mep.id)) vote = 'NO';
        else if (abstainSet.has(mep.id)) vote = 'ABSTAIN';
        ballots.push({
          memberId: mep.id,
          name: mep.fullName,
          club: mep.group,
          vote,
        });
      }

      const topicPl = pickLabel(decision.activity_label, 'pl') || voteId;
      const topicEn = pickLabel(decision.activity_label, 'en') || topicPl;
      const date = decision.activity_start_date || decision.activity_date || meetingId.slice(7);
      const byClub = computeVoteBreakdown(ballots);
      const subject =
        subjectByDecision.get(voteId) ??
        subjectByDecision.get(personIdOf((decision.inverse_consists_of ?? [])[0])) ??
        null;

      voteRecordsForStats.push({
        id: voteId,
        date,
        topic: topicPl,
        topicEn,
        ballots,
      });

      voteSummaries.push({
        id: voteId,
        meetingId,
        date,
        topicPl,
        topicEn,
        subjectPl: subject?.pl ?? null,
        subjectEn: subject?.en ?? null,
        outcome: decision.decision_outcome ? personIdOf(decision.decision_outcome) : null,
        yes: Number(decision.number_of_votes_favor) || favorSet.size,
        no: Number(decision.number_of_votes_against) || againstSet.size,
        abstain: Number(decision.number_of_votes_abstention) || abstainSet.size,
        plYes: ballots.filter((entry) => entry.vote === 'YES').length,
        plNo: ballots.filter((entry) => entry.vote === 'NO').length,
        plAbstain: ballots.filter((entry) => entry.vote === 'ABSTAIN').length,
        plAbsent: ballots.filter((entry) => entry.vote === 'ABSENT').length,
        sourceUrl: `https://data.europarl.europa.eu/en/home`,
        byClub,
      });

      meetingBallots[voteId] = ballots.map((entry) => [
        entry.memberId,
        entry.name,
        entry.club,
        entry.vote,
      ]);
    }

    writeJson(join(publicDir, `meeting-${meetingId}.json`), {
      meetingId,
      updatedAt: new Date().toISOString(),
      columns: ['memberId', 'name', 'club', 'vote'],
      votes: meetingBallots,
    });
  }

  voteSummaries.sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));

  const memberStats = aggregateMemberStats([...mepById.keys()], voteRecordsForStats, 30);

  const members = [...mepById.values()]
    .map((mep) => {
      const stat = memberStats.get(mep.id);
      return {
        id: mep.id,
        slug: memberSlug(mep.id, mep.firstName, mep.lastName),
        firstName: mep.firstName,
        lastName: mep.lastName,
        fullName: mep.fullName,
        group: mep.group,
        country: mep.country,
        profileUrl: `https://www.europarl.europa.eu/meps/en/${mep.id}`,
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

  const groupCounts = new Map();
  for (const member of members) {
    groupCounts.set(member.group, (groupCounts.get(member.group) ?? 0) + 1);
  }
  const groups = [...groupCounts.entries()]
    .map(([id, membersCount]) => ({ id, membersCount }))
    .sort((a, b) => b.membersCount - a.membersCount || a.id.localeCompare(b.id));

  const updatedAt = new Date().toISOString();
  const meta = {
    source: 'European Parliament Open Data Portal (data.europarl.europa.eu)',
    sourceUrl: 'https://data.europarl.europa.eu/',
    country: 'PL',
    updatedAt,
    fetchedMeetings,
    totalMembers: members.length,
    fetchedVotes: voteSummaries.length,
  };

  writeJson(join(dataDir, 'meta.json'), meta);
  writeJson(join(dataDir, 'groups.json'), groups);
  writeJson(join(dataDir, 'members.json'), members);
  writeJson(join(dataDir, 'votes.json'), voteSummaries);

  console.log(
    `European Parliament snapshot written: ${members.length} Polish MEPs, ${groups.length} groups, ${voteSummaries.length} roll-call votes across meetings ${fetchedMeetings.join(', ')}.`,
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
