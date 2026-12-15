'use client';

import { useState } from 'react';

import { Calendar } from '@jobber-space/components/calendar';
import type { CalendarValue } from '@jobber-space/components/calendar';
import { formatDate } from '@jobber-space/components/date-picker';
import { useLocale } from '@jobber-space/components/locale';

/** A day counted from today, as an ISO date: `'2026-12-21'`. */
function daysFromToday(days: number) {
  const date = new Date();

  date.setDate(date.getDate() + days);

  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-');
}

/** The nights between two ISO dates: the days of a stay, less the day of leaving. */
function nightsBetween(start: string, end: string) {
  return Math.round((Date.parse(end) - Date.parse(start)) / 86_400_000);
}

export default function BookingRange() {
  const locale = useLocale();
  const [stay, setStay] = useState<CalendarValue>(null);
  // Invented bookings a few days ahead, so the cabin is taken whenever this is opened.
  const [booked] = useState(() => ({ from: daysFromToday(6), to: daysFromToday(9) }));
  const [today] = useState(() => daysFromToday(0));

  const [arrival, departure] = Array.isArray(stay) ? stay : [];
  const nights = arrival && departure ? nightsBetween(arrival, departure) : 0;

  return (
    <div className="flex max-w-full flex-col gap-2">
      <div className="max-w-full self-start overflow-x-auto rounded-lg border border-neutral">
        <Calendar
          mode="range"
          months={2}
          value={stay}
          onValueChange={setStay}
          min={today}
          unavailable={booked}
          // Two nights at least means three days, counting both ends.
          minDays={3}
          maxDays={15}
        />
      </div>
      <p className="text-sm text-neutral-muted">
        {nights > 0
          ? `${nights} ${nights === 1 ? 'night' : 'nights'}, from ${formatDate(arrival ?? null, locale)}.`
          : 'Choose the day you arrive, then the day you leave: 2 to 14 nights.'}
      </p>
    </div>
  );
}
