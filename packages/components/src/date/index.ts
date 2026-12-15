/*
 * The day as the calendar and the date pickers take and give it, an ISO date (`'2026-10-30'`),
 * without a component, so a server component may use it too: `todayDate()` is today, in a time
 * zone if it's given one, `addDays(todayDate(), -6)` a day counted from another, and
 * `formatDate(day, locale)` the day as a person reads it.
 *
 *   <DatePicker min={todayDate()} max={addDays(todayDate(), 30)} />
 *
 * Today is the clock's: a page prerendered with it keeps the day it was built, so a component
 * reads it in the browser or under `<Suspense>`.
 */
export { formatDate } from './date.js';
export { addDays, todayDate } from '@ui-sdk/core/date';
