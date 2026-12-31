/*
 * The compact text form of a list of ballots, one member per line: club, vote, profile slug and
 * name, separated by tabs. It keeps a vote page a fraction of the size of the sitting file.
 */
export type Ballot = 'yes' | 'no' | 'abstain' | 'absent';

export interface BallotRow {
  key: number;
  club: string;
  ballot: Ballot;
  slug: string;
  name: string;
}

const CODES: Record<string, Ballot> = { Y: 'yes', N: 'no', A: 'abstain', X: 'absent' };
const LETTERS: Record<string, string> = { YES: 'Y', NO: 'N', ABSTAIN: 'A' };

export function packBallot(club: string, vote: string, slug: string, name: string): string {
  return [club, LETTERS[vote] ?? 'X', slug, name].join('\t');
}

export function unpackBallots(text: string): BallotRow[] {
  if (text === '') return [];
  return text.split('\n').map((line, key) => {
    const [club, code, slug, name] = line.split('\t');
    return { key, club, ballot: CODES[code] ?? 'absent', slug, name };
  });
}
