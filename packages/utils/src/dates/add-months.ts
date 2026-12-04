import { timeToDay } from './plain-day.js';

/**
 * The same day `months` months later (earlier, when negative), kept in its month: January 31
 * plus one month is the last day of February. Its first seven characters are the month
 * (`2026-02`), as a calendar takes it.
 */
export function addMonths(day: string, months: number): string {
  const [year = 0, month = 1, date = 1] = day.split('-').map(Number);
  const index = month - 1 + months;
  const lastDate = new Date(Date.UTC(year, index + 1, 0)).getUTCDate();

  return timeToDay(Date.UTC(year, index, Math.min(date, lastDate)));
}
