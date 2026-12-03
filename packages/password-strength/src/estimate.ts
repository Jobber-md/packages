import {
  dateMatches,
  endingMatches,
  plain,
  repeatMatches,
  rowMatches,
  sequenceMatches,
  wordMatches,
} from './matches.js';
import type { Match, PasswordReason, Ranks } from './matches.js';

/*
 * The guesses a password takes: the cheapest way to put it together from its guessable parts, and
 * from single characters where there is none. The idea and the score's limits are zxcvbn's
 * (Dropbox, MIT); the code and the parts are this package's.
 */

/** 0: too easy to guess … 4: very hard. */
export type PasswordScore = 0 | 1 | 2 | 3 | 4;

/** Refuse a new password below this, in the form and on the server alike. */
export const PASSWORD_MIN_SCORE = 2 satisfies PasswordScore;

export interface PasswordStrength {
  score: PasswordScore;
  /** What weakens it most, to say in the project's own words; null when it is strong (3 and 4). */
  reason: PasswordReason | 'short' | null;
}

export interface PasswordEstimatorOptions {
  /** Passwords people use, most common first: `commonPasswords` of `/common`, or the project's own. */
  common?: readonly string[];
  /** Words that are easy to guess in this project: its name, its city, a local word for "password". */
  words?: readonly string[];
  /** Rows of keys besides QWERTY's, as they go on a keyboard: `йцукен…`. */
  rows?: readonly string[];
}

/** Scores a password; `personalData` is what is known of the person: name, email, company. */
export type PasswordEstimator = (
  password: string,
  personalData?: readonly string[],
) => PasswordStrength;

const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm', '1234567890'];

/** A character nothing is known of: ten guesses, less than its alphabet, as people don't choose at random. */
const CHARACTER = 1;

/** More than this is strong whatever it holds, and is not worth the time. */
const MAX_CHARACTERS = 100;

/** log10 of the guesses each score starts at: 1, 2, 3, 4. */
const LIMITS = [3, 6, 8, 10];

/** Exactly at a limit is below it: sums of logarithms are never exact. */
const MARGIN = 1e-6;

/** A word the project gave: after the first few guesses. */
const GIVEN_RANK = 10;

const ranksOf = (words: readonly string[], from: number): Ranks => {
  const ranks = new Map<string, number>();

  for (const [index, word] of words.entries()) {
    const key = [...word].map(plain).join('');

    if (!ranks.has(key)) {
      ranks.set(key, from + index);
    }
  }

  return ranks;
};

/** The person's data as whole values and their parts: `ana.popescu@example.com` → `ana`, `popescu`. */
function ownWords(values: readonly string[]): string[] {
  const words = new Set<string>();

  for (const value of values) {
    const lower = value.trim().toLowerCase();

    for (const part of [lower, ...lower.split(/[^\p{L}\p{N}]+/u)]) {
      if (part.length >= 3) {
        words.add(part);
      }
    }
  }

  return [...words];
}

interface Best {
  cost: number;
  match: Match | null;
  from: number;
}

/** The cheapest way through: its cost, and the parts it took. */
function cheapest(length: number, matches: readonly Match[]): { cost: number; taken: Match[] } {
  const byEnd = Map.groupBy(matches, (match) => match.end);
  const best: Best[] = [{ cost: 0, match: null, from: 0 }];

  for (let end = 1; end <= length; end += 1) {
    let choice: Best = { cost: (best[end - 1]?.cost ?? 0) + CHARACTER, match: null, from: end - 1 };

    for (const match of byEnd.get(end) ?? []) {
      const cost = (best[match.start]?.cost ?? 0) + match.cost;

      if (cost < choice.cost) {
        choice = { cost, match, from: match.start };
      }
    }

    best.push(choice);
  }

  const taken: Match[] = [];

  for (let at = length; at > 0; at = best[at]?.from ?? 0) {
    const match = best[at]?.match;

    if (match) {
      taken.push(match);
    }
  }

  return { cost: best[length]?.cost ?? 0, taken };
}

/** An estimator; make it once and keep it. */
export function createPasswordEstimator({
  common = [],
  words = [],
  rows = [],
}: PasswordEstimatorOptions = {}): PasswordEstimator {
  const commonRanks = ranksOf(common, 1);
  const wordRanks = ranksOf(words, GIVEN_RANK);
  const allRows = [...ROWS, ...rows.map((row) => row.toLowerCase())];

  const matchesOf = (characters: readonly string[], personal: Ranks): Match[] => [
    ...wordMatches(characters, personal, 'personal', 3),
    ...wordMatches(characters, commonRanks, 'common', 4),
    ...wordMatches(characters, wordRanks, 'common', 3),
    ...sequenceMatches(characters),
    ...rowMatches(characters, allRows),
    ...dateMatches(characters.join('')),
    ...endingMatches(characters),
  ];

  return (password, personalData = []) => {
    const characters = [...password].slice(0, MAX_CHARACTERS);
    const personal = ranksOf(ownWords(personalData), 1);
    const matches = [
      ...matchesOf(characters, personal),
      ...repeatMatches(characters, (part) => cheapest(part.length, matchesOf(part, personal)).cost),
    ];
    const { cost, taken } = cheapest(characters.length, matches);
    const score = LIMITS.filter((limit) => cost > limit + MARGIN).length as PasswordScore;

    if (score >= 3) {
      return { score, reason: null };
    }

    // The part that saves a guesser the most.
    const weakest = taken
      .filter((match) => match.reason !== undefined)
      .toSorted((a, b) => b.end - b.start - b.cost - (a.end - a.start - a.cost))[0];

    return { score, reason: weakest?.reason ?? 'short' };
  };
}
