/*
 * The parts of a password someone would guess before trying every character: each a span of it
 * with how many guesses it takes (as a power of ten).
 */

/** What a part is, as the weakest one is named to the person. */
export type PasswordReason = 'personal' | 'common' | 'repeat' | 'sequence' | 'date';

export interface Match {
  /** The first character of the part, and the one after its last. */
  start: number;
  end: number;
  /** log10 of the guesses. */
  cost: number;
  /** Absent for the usual ending (`123`, `!`): it makes a password weak, but isn't worth naming. */
  reason?: PasswordReason;
}

/** A word with its place: the guesses before it. */
export type Ranks = ReadonlyMap<string, number>;

/** Digits and signs typed as letters: `p@ssw0rd`. */
const LEET: Readonly<Record<string, string>> = {
  '0': 'o',
  '1': 'i',
  '3': 'e',
  '4': 'a',
  '5': 's',
  '7': 't',
  '@': 'a',
  $: 's',
  '!': 'i',
};

/** What people put at the end when a rule asks for a digit and a sign, most usual first. */
const ENDINGS = [
  '1',
  '!',
  '123',
  '1!',
  '12',
  '123!',
  '.',
  '@',
  '01',
  '2',
  '1234',
  '12!',
  '7',
  '?',
  '13',
  '11',
  '#',
  '69',
  '22',
  '007',
  '1.',
  '!1',
  '@1',
  '@123',
  '_1',
  '99',
  '00',
  '77',
  '*',
  '$',
];

const MAX_WORD = 24;

/** A character as words are compared: lower case, without its accent. */
export function plain(character: string): string {
  return character.toLowerCase().normalize('NFD').charAt(0);
}

/** How many ways of writing the word in capitals come before this one. */
function capitals(characters: readonly string[]): number {
  const upper = characters.map((character) => character !== character.toLowerCase());
  const count = upper.filter(Boolean).length;

  if (count === 0) {
    return 1;
  }

  if (count === characters.length || (count === 1 && (upper[0] || upper.at(-1)))) {
    return 2;
  }

  return 2 ** Math.min(count, characters.length - count, 8) * 2;
}

/** Words of a list, as typed, backwards or with digits for letters. */
export function wordMatches(
  characters: readonly string[],
  words: Ranks,
  reason: PasswordReason,
  minLength: number,
): Match[] {
  const lower = characters.map(plain);
  const letters = lower.map((character) => LEET[character] ?? character);
  const found: Match[] = [];

  for (let start = 0; start < lower.length; start += 1) {
    for (let end = start + minLength; end <= Math.min(lower.length, start + MAX_WORD); end += 1) {
      const typed = lower.slice(start, end).join('');
      const read = letters.slice(start, end).join('');
      let guesses = words.get(typed);

      if (guesses === undefined && read !== typed) {
        const rank = words.get(read);

        guesses = rank === undefined ? undefined : rank * 4;
      }

      if (guesses === undefined) {
        const rank = words.get([...typed].toReversed().join(''));

        guesses = rank === undefined ? undefined : rank * 2;
      }

      if (guesses !== undefined) {
        const cost = Math.log10(guesses * capitals(characters.slice(start, end)));

        found.push({ start, end, cost, reason });
      }
    }
  }

  return found;
}

/** `aaaa`, `abcabc`: the part repeated, and how many times. `costOf` is the part's own. */
export function repeatMatches(
  characters: readonly string[],
  costOf: (part: readonly string[]) => number,
): Match[] {
  const found: Match[] = [];

  for (let start = 0; start < characters.length; start += 1) {
    for (let size = 1; start + size * 2 <= characters.length; size += 1) {
      const part = characters.slice(start, start + size);
      let end = start + size;

      while (part.every((character, index) => characters[end + index] === character)) {
        end += size;
      }

      const times = (end - start) / size;

      if (times > 1 && end - start >= 3) {
        found.push({ start, end, cost: costOf(part) + Math.log10(times), reason: 'repeat' });
        // A longer part repeated from here is this one, repeated.
        break;
      }
    }
  }

  return found;
}

/** Characters one after another, up or down: `abcd`, `4321`, `абв`. */
export function sequenceMatches(characters: readonly string[]): Match[] {
  const codes = characters.map((character) => character.toLowerCase().codePointAt(0) ?? 0);
  const found: Match[] = [];
  let start = 0;

  while (start < codes.length - 2) {
    const step = (codes[start + 1] ?? 0) - (codes[start] ?? 0);
    let end = start + 2;

    if (Math.abs(step) === 1) {
      while (end < codes.length && (codes[end] ?? 0) - (codes[end - 1] ?? 0) === step) {
        end += 1;
      }

      if (end - start >= 3) {
        const first = characters[start]?.toLowerCase() ?? '';
        const starts = '019az'.includes(first) ? 4 : /\d/.test(first) ? 10 : 26;

        found.push({
          start,
          end,
          cost: Math.log10(starts * (end - start) * (step < 0 ? 2 : 1)),
          reason: 'sequence',
        });
        start = end - 1;
        continue;
      }
    }

    start += 1;
  }

  return found;
}

/** Keys side by side on a keyboard, either way: `qwerty`, `poiu`. */
export function rowMatches(characters: readonly string[], rows: readonly string[]): Match[] {
  const lower = characters.map((character) => character.toLowerCase());
  const both = rows.flatMap((row) => [row, [...row].toReversed().join('')]);
  const found: Match[] = [];

  for (let start = 0; start + 4 <= lower.length; start += 1) {
    for (let end = lower.length; end - start >= 4; end -= 1) {
      const part = lower.slice(start, end).join('');

      if (both.some((row) => row.includes(part))) {
        found.push({
          start,
          end,
          cost: Math.log10(both.length * 10 * (end - start)),
          reason: 'sequence',
        });
        break;
      }
    }
  }

  return found;
}

/** Years and days: `1990`, `24.12.1990`, `241290`. */
export function dateMatches(password: string): Match[] {
  const found: Match[] = [];
  const add = (pattern: RegExp, guesses: number) => {
    for (const match of password.matchAll(pattern)) {
      const start = Array.from(password.slice(0, match.index)).length;

      found.push({
        start,
        end: start + Array.from(match[0]).length,
        cost: Math.log10(guesses),
        reason: 'date',
      });
    }
  };

  add(/(?=((?:19|20)\d\d))(?:19|20)\d\d/g, 50);
  add(/(?:0[1-9]|[12]\d|3[01])(?:0[1-9]|1[0-2])(?:19|20)?\d\d/g, 365 * 50);
  add(/(?:19|20)\d\d(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])/g, 365 * 50);
  add(/(?:0?[1-9]|[12]\d|3[01])[./\-_ ](?:0?[1-9]|1[0-2])[./\-_ ](?:19|20)?\d\d/g, 365 * 50 * 4);

  return found;
}

/** What people add at the end: `1`, `!`, `123!`. */
export function endingMatches(characters: readonly string[]): Match[] {
  const password = characters.join('');

  return ENDINGS.flatMap((ending, index) =>
    password.endsWith(ending) && password.length > ending.length
      ? [
          {
            start: characters.length - ending.length,
            end: characters.length,
            cost: Math.log10(index + 2),
          },
        ]
      : [],
  );
}
