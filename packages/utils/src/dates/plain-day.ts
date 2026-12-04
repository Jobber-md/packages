/*
 * A calendar day as `YYYY-MM-DD`, read as its UTC midnight: date-only arithmetic with no time
 * zone and no daylight saving to trip on. Shared by the day helpers, not exported.
 */

/** The UTC midnight of the day, in milliseconds. */
export function dayToTime(day: string): number {
  return Date.parse(`${day}T00:00:00Z`);
}

/** The day a UTC time falls on. */
export function timeToDay(time: number): string {
  return new Date(time).toISOString().slice(0, 10);
}
