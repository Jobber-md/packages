const formatters = new Map<string, Intl.DateTimeFormat>();

function formatterIn(timeZone: string | undefined): Intl.DateTimeFormat {
  const key = timeZone ?? '';
  let formatter = formatters.get(key);

  if (!formatter) {
    // The Gregorian calendar and Latin digits whatever the runtime's locale.
    formatter = new Intl.DateTimeFormat('en-US-u-ca-gregory-nu-latn', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    formatters.set(key, formatter);
  }

  return formatter;
}

/** Today in a time zone, `YYYY-MM-DD`; without a zone, the runtime's own. */
export function todayDate(timeZone?: string): string {
  const parts = formatterIn(timeZone).formatToParts(Date.now());
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((entry) => entry.type === type)?.value ?? '';

  return `${part('year').padStart(4, '0')}-${part('month')}-${part('day')}`;
}
