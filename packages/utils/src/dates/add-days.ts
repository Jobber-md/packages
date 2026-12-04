import { DAY_MS } from './day-ms.js';
import { dayToTime, timeToDay } from './plain-day.js';

/** The day `days` after this one, `YYYY-MM-DD` (before it, when negative). */
export function addDays(day: string, days: number): string {
  return timeToDay(dayToTime(day) + days * DAY_MS);
}
