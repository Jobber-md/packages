/**
 * The day as a `Date` at noon UTC, to format with `timeZone: 'UTC'`: the day itself, with half
 * a day's margin should a formatter apply another zone.
 */
export function dayDate(day: string): Date {
  return new Date(`${day}T12:00:00Z`);
}
