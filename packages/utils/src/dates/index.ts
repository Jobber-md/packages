/*
 * Calendar days as `YYYY-MM-DD` strings: what a date input gives, sorts as text and survives JSON.
 * The arithmetic is on UTC midnights (plain-day.ts), so no time zone or daylight saving shifts a
 * day; a zone enters only where an instant becomes a day (dayKey, todayDate).
 */

export { addDays } from './add-days.js';
export { addMonths } from './add-months.js';
export { dayDate } from './day-date.js';
export { dayKey } from './day-key.js';
export { DAY_MS } from './day-ms.js';
export { daysBetween } from './days-between.js';
export { monthStart } from './month-start.js';
export { todayDate } from './today-date.js';
