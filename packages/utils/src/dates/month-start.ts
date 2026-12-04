import { timeToDay } from './plain-day.js';

/** The first day of the day's month, or of the month `months` after it (before, when negative). */
export function monthStart(day: string, months = 0): string {
  const [year = 0, month = 1] = day.split('-').map(Number);

  return timeToDay(Date.UTC(year, month - 1 + months, 1));
}
