/**
 * The `Intl` locale the calendar and the pickers read names and formats from, for the
 * app's language. English is British, day before month, as in Moldova: `en` is `en-GB`.
 * Romanian and Russian are themselves; a region the app passes (`ro-MD`) is kept.
 */
export function calendarLocale(code: string): string {
  return code === 'en' ? 'en-GB' : code;
}
