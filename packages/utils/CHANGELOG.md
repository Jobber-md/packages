# @jobber-space/utils

## 0.0.3

### Patch Changes

- 4e1032a: `@jobber-space/utils/durations`: a length of time by its units, `secondsOf({ minutes: 15 })` and `millisecondsOf({ minutes: 15 })`, in place of `15 * 60 * 1000`.

## 0.0.2

### Patch Changes

- fdc0f42: The repository is now `Jobber-md/packages` (was `Jobber-md/web-kit`): the package's homepage, issues and repository
  links point there.

## 0.0.1

### Patch Changes

- 7a67a19: `@jobber-space/utils/arrays`, a second topic: `repeat(length, (index) => …)`, a list of `length` items each made from its index.
- 233c0c4: A new package of small plain helpers, one topic per entry. The first is `@jobber-space/utils/dates`: calendar days as `YYYY-MM-DD` in any time zone (`todayDate`, `dayKey`, `addDays`, `addMonths`, `monthStart`, `daysBetween`, `dayDate`, `DAY_MS`). No dependencies.
