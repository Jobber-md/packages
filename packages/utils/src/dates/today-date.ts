import { dayKey } from './day-key.js';

/** Today in a time zone, `YYYY-MM-DD`; without a zone, the runtime's own. */
export function todayDate(timeZone?: string): string {
  return dayKey(Date.now(), timeZone);
}
