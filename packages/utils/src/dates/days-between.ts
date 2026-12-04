import { DAY_MS } from './day-ms.js';
import { dayToTime } from './plain-day.js';

/** Whole days from one day to another: 1 from today to tomorrow, negative backwards. */
export function daysBetween(from: string, to: string): number {
  return Math.round((dayToTime(to) - dayToTime(from)) / DAY_MS);
}
