/*
 * Pure statistical and normalization helpers for parliamentary voting records.
 * Computes per-club majorities at the time of each vote, member attendance,
 * votes against a member's own group, and stable ASCII URL slugs.
 */

export function assertShape(condition, message) {
  if (!condition) {
    throw new Error(`Upstream data shape error: ${message}`);
  }
}

export function normalizeVote(raw) {
  const value = String(raw ?? '').toUpperCase();
  if (value === 'YES' || value === 'FOR' || value === 'FAVOR') return 'YES';
  if (value === 'NO' || value === 'AGAINST') return 'NO';
  if (value === 'ABSTAIN' || value === 'ABSTENTION') return 'ABSTAIN';
  return 'ABSENT';
}

export function computeClubMajority(ballots) {
  const counts = new Map();
  for (const ballot of ballots) {
    const club = ballot.club || 'niez.';
    const vote = normalizeVote(ballot.vote);
    if (vote === 'ABSENT') continue;
    let bucket = counts.get(club);
    if (!bucket) {
      bucket = { YES: 0, NO: 0, ABSTAIN: 0 };
      counts.set(club, bucket);
    }
    bucket[vote] += 1;
  }
  const majorities = new Map();
  for (const [club, bucket] of counts.entries()) {
    const entries = [
      ['YES', bucket.YES],
      ['NO', bucket.NO],
      ['ABSTAIN', bucket.ABSTAIN],
    ].sort((a, b) => b[1] - a[1]);
    if (entries[0][1] > 0 && entries[0][1] > entries[1][1]) {
      majorities.set(club, entries[0][0]);
    } else {
      majorities.set(club, null);
    }
  }
  return majorities;
}

export function computeVoteBreakdown(ballots) {
  const majorities = computeClubMajority(ballots);
  const groups = new Map();
  for (const ballot of ballots) {
    const club = ballot.club || 'niez.';
    const vote = normalizeVote(ballot.vote);
    let row = groups.get(club);
    if (!row) {
      row = {
        club,
        yes: 0,
        no: 0,
        abstain: 0,
        absent: 0,
        total: 0,
        majority: majorities.get(club) ?? null,
      };
      groups.set(club, row);
    }
    if (vote === 'YES') row.yes += 1;
    else if (vote === 'NO') row.no += 1;
    else if (vote === 'ABSTAIN') row.abstain += 1;
    else row.absent += 1;
    row.total += 1;
  }
  return [...groups.values()].sort((a, b) => b.total - a.total || a.club.localeCompare(b.club));
}

export function aggregateMemberStats(memberIds, votes, recentLimit = 30) {
  const stats = new Map();
  for (const id of memberIds) {
    stats.set(String(id), {
      votesCast: 0,
      votesEligible: 0,
      votesWithClub: 0,
      votesAgainstClub: 0,
      attendancePct: null,
      rebellionPct: null,
      recentVotes: [],
    });
  }

  const ordered = [...votes].sort((a, b) => String(b.date).localeCompare(String(a.date)));

  for (const vote of ordered) {
    const majorities = computeClubMajority(vote.ballots);
    for (const ballot of vote.ballots) {
      const key = String(ballot.memberId);
      const record = stats.get(key);
      if (!record) continue;
      const normalized = normalizeVote(ballot.vote);
      const club = ballot.club || 'niez.';
      const clubMajority = majorities.get(club) ?? null;
      record.votesEligible += 1;
      let againstClub = false;
      if (normalized !== 'ABSENT') {
        record.votesCast += 1;
        if (clubMajority !== null) {
          if (normalized === clubMajority) {
            record.votesWithClub += 1;
          } else {
            record.votesAgainstClub += 1;
            againstClub = true;
          }
        }
      }
      if (record.recentVotes.length < recentLimit) {
        record.recentVotes.push({
          voteId: vote.id,
          date: vote.date,
          topic: vote.topic,
          topicEn: vote.topicEn ?? null,
          vote: normalized,
          clubAtVote: club,
          clubMajority,
          againstClub,
        });
      }
    }
  }

  for (const record of stats.values()) {
    record.attendancePct =
      record.votesEligible > 0
        ? Math.round((record.votesCast / record.votesEligible) * 1000) / 10
        : null;
    const compared = record.votesWithClub + record.votesAgainstClub;
    record.rebellionPct =
      compared > 0 ? Math.round((record.votesAgainstClub / compared) * 1000) / 10 : null;
  }

  return stats;
}

export function slugify(text) {
  return String(text ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[łŁ]/g, 'l')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function memberSlug(id, firstName, lastName) {
  const base = slugify(`${firstName} ${lastName}`);
  return base ? `${id}-${base}` : String(id);
}
