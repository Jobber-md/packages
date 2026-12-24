/*
 * Cron in a time zone: `minute hour day month weekday`, or six fields with the second first.
 * Numbers, `*`, ranges `a-b`, steps `/n` and lists `,`; weekday 0 or 7 is Sunday. When both the day
 * and the weekday are restricted, either one matching is enough, as in cron. No names (`MON`), no
 * `L`, `W` or `#`.
 */

const FIELDS: readonly (readonly [min: number, max: number])[] = [
  [0, 59],
  [0, 59],
  [0, 23],
  [1, 31],
  [1, 12],
  [0, 7],
];

export interface Cron {
  readonly second: ReadonlySet<number>;
  readonly minute: ReadonlySet<number>;
  readonly hour: ReadonlySet<number>;
  readonly day: ReadonlySet<number>;
  readonly month: ReadonlySet<number>;
  readonly weekday: ReadonlySet<number>;
  readonly anyDay: boolean;
  readonly anyWeekday: boolean;
  /** Seconds the zone's clock is ahead of UTC at a second since the epoch. */
  readonly offsetAt: (at: number) => number;
}

/** Throws on a pattern or a zone it can't read: one in code fails at start. */
export function parseCron(pattern: string, timeZone: string): Cron {
  const given = pattern.trim().split(/\s+/);
  const parts = given.length === 5 ? ['0', ...given] : given;

  if (parts.length !== FIELDS.length) {
    throw new Error(`Cron "${pattern}": expected 5 fields, or 6 with the second first`);
  }

  const [second, minute, hour, day, month, weekday] = parts.map((part, index) => {
    const [min, max] = FIELDS[index]!;

    return parseField(part, min, max, pattern);
  }) as [Set<number>, Set<number>, Set<number>, Set<number>, Set<number>, Set<number>];

  if (weekday.delete(7)) {
    weekday.add(0);
  }

  return {
    second,
    minute,
    hour,
    day,
    month,
    weekday,
    anyDay: parts[3] === '*',
    anyWeekday: parts[5] === '*',
    offsetAt: zoneOffsets(timeZone),
  };
}

function parseField(text: string, min: number, max: number, pattern: string): Set<number> {
  const values = new Set<number>();

  for (const part of text.split(',')) {
    const [range = '', stepText, ...more] = part.split('/');
    const step = stepText === undefined ? 1 : toNumber(stepText, pattern);
    const [fromText = '', toText, ...rest] = range.split('-');

    if (more.length > 0 || rest.length > 0) {
      throw new Error(`Cron "${pattern}": "${part}" can't be read`);
    }

    const from = range === '*' ? min : toNumber(fromText, pattern);
    const to = range === '*' ? max : toText === undefined ? undefined : toNumber(toText, pattern);
    // `5/15`: from 5 to the end.
    const last = to ?? (stepText === undefined ? from : max);

    if (from < min || last > max || from > last || step < 1) {
      throw new Error(`Cron "${pattern}": "${part}" is out of ${String(min)}-${String(max)}`);
    }

    for (let value = from; value <= last; value += step) {
      values.add(value);
    }
  }

  return values;
}

function toNumber(text: string, pattern: string): number {
  if (!/^\d+$/.test(text)) {
    throw new Error(`Cron "${pattern}": "${text}" is not a number`);
  }

  return Number(text);
}

/** How far back a change of the clock is looked for: none moves it by more. */
const SHIFT_WINDOW = 3 * 60 * 60;

/**
 * Whether the schedule runs at `at`, seconds since the epoch. Where the clock goes back and an
 * hour comes twice, a schedule at set hours runs the first time only, and one of every hour runs
 * each real hour. Where it goes forward, a run in the skipped hour runs as much later by the
 * clock: `20 3 * * *` at 04:20.
 */
export function cronFiresAt(cron: Cron, at: number): boolean {
  const offset = cron.offsetAt(at);
  const before = cron.offsetAt(at - SHIFT_WINDOW);
  const wall = at + offset;

  if (cronMatches(cron, wall)) {
    // The same wall time came already, before the clock went back.
    const repeated = before > offset && cron.offsetAt(at - (before - offset)) === before;

    if (!repeated || cron.hour.size === 24) {
      return true;
    }
  }

  const shift = offset - before;

  // The wall time this instant had been, had the clock not gone forward: one that never came.
  return shift > 0 && cron.offsetAt(at - shift) === before && cronMatches(cron, wall - shift);
}

const DAY = 24 * 60 * 60;

/** 29 February is eight years off at most, over a century that has none. */
const SEARCHED_DAYS = 8 * 366;

/** The first second after `after` that the schedule runs at; undefined for one that never does. */
export function nextFire(cron: Cron, after: number): number | undefined {
  const first = after + 1;
  const firstDay = Math.floor(first / DAY);

  for (let day = firstDay; day < firstDay + SEARCHED_DAYS; day++) {
    // Any zone's clock shows this day of UTC, the one before or the one after: mostly none is due.
    if (![day - 1, day, day + 1].some((shown) => dayMatches(cron, new Date(shown * DAY * 1000)))) {
      continue;
    }

    for (let quarter = day * DAY; quarter < (day + 1) * DAY; quarter += QUARTER) {
      if (!hourMayMatch(cron, quarter)) {
        continue;
      }

      for (let at = Math.max(first, quarter); at < quarter + QUARTER; at++) {
        if (cronFiresAt(cron, at)) {
          return at;
        }
      }
    }
  }

  return undefined;
}

/** Whether a second of this quarter can be one of the pattern's, by either clock `cronFiresAt` reads. */
function hourMayMatch(cron: Cron, quarter: number): boolean {
  return [cron.offsetAt(quarter), cron.offsetAt(quarter - SHIFT_WINDOW)].some((offset) =>
    cron.hour.has(modulo(Math.floor((quarter + offset) / 3600), 24)),
  );
}

/** Whether a wall time, as seconds since the epoch of a clock at UTC, is one of the pattern's. */
function cronMatches(cron: Cron, wall: number): boolean {
  // The cheap ones first: this runs for every second of a day at start.
  if (!cron.second.has(modulo(wall, 60)) || !cron.minute.has(modulo(Math.floor(wall / 60), 60))) {
    return false;
  }

  const date = new Date(wall * 1000);

  return cron.hour.has(date.getUTCHours()) && dayMatches(cron, date);
}

function dayMatches(cron: Cron, date: Date): boolean {
  if (!cron.month.has(date.getUTCMonth() + 1)) {
    return false;
  }

  const day = cron.day.has(date.getUTCDate());
  const weekday = cron.weekday.has(date.getUTCDay());

  return cron.anyDay || cron.anyWeekday ? day && weekday : day || weekday;
}

const modulo = (value: number, by: number): number => ((value % by) + by) % by;

/** Clocks change on a quarter of an hour of UTC, so an offset holds for the whole quarter. */
const QUARTER = 15 * 60;

/** More than a day of quarters, and what is looked back from it. */
const KEPT_QUARTERS = 200;

function zoneOffsets(timeZone: string): (at: number) => number {
  const format = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  });

  const kept = new Map<number, number>();

  return (at) => {
    const quarter = Math.floor(at / QUARTER);
    const known = kept.get(quarter);

    if (known !== undefined) {
      return known;
    }

    if (kept.size >= KEPT_QUARTERS) {
      kept.clear();
    }

    const start = quarter * QUARTER;
    const parts = new Map<string, number>(
      format.formatToParts(start * 1000).map(({ type, value }) => [type, Number(value)]),
    );
    const part = (type: string): number => parts.get(type) ?? 0;

    const wall = Date.UTC(
      part('year'),
      part('month') - 1,
      part('day'),
      part('hour'),
      part('minute'),
      part('second'),
    );
    const offset = wall / 1000 - start;

    kept.set(quarter, offset);

    return offset;
  };
}
