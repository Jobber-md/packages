import { formatDate as formatIsoDate } from '@ui-sdk/core/date';

/** `30 Oct 2026` in the locale's medium format, for `'2026-10-30'`; `null` for no day. */
export function formatDate(value: string | null, locale: string): string | null {
  return value ? formatIsoDate(value, locale, { dateStyle: 'medium' }) : null;
}
