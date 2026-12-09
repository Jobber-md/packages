# @jobber-space/utils

Small plain helpers, one topic per entry. No dependencies, no React, no Node: they run in a browser, on a server and at
the edge alike. Part of [Jobber Space packages](https://github.com/Jobber-md/packages), by Jobber Space SRL; the other
packages of the kit don't need it.

```sh
pnpm add @jobber-space/utils
```

There is no root entry: import the topic you need.

## `@jobber-space/utils/dates`

Calendar days as `YYYY-MM-DD` strings: what an `<input type="date">` gives, sorts as text and survives JSON. The
arithmetic runs on UTC midnights, so no time zone or daylight saving shifts a day. A time zone matters only where an
instant becomes a day.

```ts
import { addDays, daysBetween, todayDate } from '@jobber-space/utils/dates';

const today = todayDate('Europe/Chisinau'); // '2026-12-04'
const due = addDays(today, 7); // '2026-12-11'

daysBetween(today, due); // 7
```

| Function                      | What it does                                                                                |
| ----------------------------- | ------------------------------------------------------------------------------------------- |
| `todayDate(timeZone?)`        | Today in a time zone; without one, the runtime's.                                           |
| `dayKey(instant, timeZone?)`  | The day an instant (`Date` or milliseconds) falls on in a time zone.                        |
| `addDays(day, days)`          | The day `days` later (earlier when negative).                                               |
| `addMonths(day, months)`      | The same day `months` later, kept in its month: January 31 + 1 is the last day of February. |
| `monthStart(day, months = 0)` | The first day of the day's month, or of the month `months` after it.                        |
| `daysBetween(from, to)`       | Whole calendar days from one day to another: 1 from today to tomorrow, negative backwards.  |
| `dayDate(day)`                | The day as a `Date` at noon UTC, to format with `timeZone: 'UTC'`.                          |
| `DAY_MS`                      | A day in milliseconds, for spans between instants; whole calendar days are `daysBetween`'s. |

The input is a valid `YYYY-MM-DD`: the functions don't check it. A time zone is an IANA name (`Europe/Chisinau`),
as `Intl.DateTimeFormat` takes it.

## `@jobber-space/utils/durations`

A length of time written by its units, in place of `15 * 60 * 1000`: in seconds for a cookie's `Max-Age` or a cache's
`max-age`, in milliseconds for a timer or a `…Ms` option.

```ts
import { millisecondsOf, secondsOf } from '@jobber-space/utils/durations';

setTimeout(refresh, millisecondsOf({ minutes: 15 })); // 900_000
cookie.maxAge = secondsOf({ days: 30 }); // 2_592_000
```

| Function               | What it does                                                         |
| ---------------------- | -------------------------------------------------------------------- |
| `secondsOf(span)`      | The span in seconds: `{ hours: 1, minutes: 30 }` is 5400.            |
| `millisecondsOf(span)` | The span in milliseconds: `{ minutes: 15 }` is 900 000.              |
| `Span`                 | `{ weeks?, days?, hours?, minutes?, seconds? }`, each unit optional. |

A week is 7 days and a day 24 hours: a span is a fixed length, not a calendar step. A day later on the calendar, across
a daylight-saving change, is `addDays`'s.

## `@jobber-space/utils/arrays`

```ts
import { repeat } from '@jobber-space/utils/arrays';

repeat(3, (index) => <Skeleton key={index} />);
```

| Function                       | What it does                                                                                                                                     |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `repeat(length, (index) => …)` | A list of `length` items, each made from its index: in place of `Array.from({ length }, …)`. A `RangeError` for a negative or fractional length. |

## License

MIT
