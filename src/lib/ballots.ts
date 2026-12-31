/*
 * Build-time reader of the per-sitting (Sejm) and per-meeting (European Parliament) ballot
 * files in public/data/. Returns the ballots of one vote in alphabetical order as compact text
 * for the BallotList island, with the profile slug of every member that has a page. Only the
 * file read last stays in memory, because votes of one sitting are built one after another.
 */
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { packBallot } from './ballotText';
import { loadEpData, loadSejmData } from './data';
import type { Parliament } from './names';

type BallotTuple = [string | number, string, string, string];

let lastFile = '';
let lastVotes: Record<string, BallotTuple[]> = {};
const people = new Map<Parliament, Map<string, { slug: string; sortName: string }>>();

function peopleOf(parliament: Parliament) {
  let known = people.get(parliament);
  if (!known) {
    const members = parliament === 'sejm' ? loadSejmData().members : loadEpData().members;
    known = new Map(
      members.map((member) => [
        String(member.id),
        { slug: member.slug, sortName: `${member.lastName} ${member.firstName}` },
      ]),
    );
    people.set(parliament, known);
  }
  return known;
}

export function ballotsOfVote(parliament: Parliament, file: string, voteId: string): string {
  const path = resolve(`public/data/${parliament}/${file}.json`);
  if (path !== lastFile) {
    lastVotes = existsSync(path)
      ? (JSON.parse(readFileSync(path, 'utf8')) as { votes: typeof lastVotes }).votes
      : {};
    lastFile = path;
  }
  const known = peopleOf(parliament);
  return (lastVotes[voteId] ?? [])
    .map(([id, name, club, vote]) => {
      const person = known.get(String(id));
      return {
        sortName: person?.sortName ?? name,
        line: packBallot(club, vote, person?.slug ?? '', name),
      };
    })
    .sort((a, b) => a.sortName.localeCompare(b.sortName, 'pl'))
    .map((entry) => entry.line)
    .join('\n');
}
