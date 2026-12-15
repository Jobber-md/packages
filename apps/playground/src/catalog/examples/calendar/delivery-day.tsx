'use client';

import { useState } from 'react';

import { Calendar } from '@jobber-space/components/calendar';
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

export default function DeliveryDay() {
  const locale = useLocale();
  const [day, setDay] = useState<string | null>(null);
  // Read once: the earliest day doesn't move while the page is open.
  const [earliest] = useState(() => daysFromToday(2));

  return (
    <div className="flex flex-col gap-2">
      <div className="self-start rounded-lg border border-neutral">
        <Calendar
          value={day}
          onValueChange={(next) => setDay(typeof next === 'string' ? next : null)}
          // Orders need two days to pack, and couriers don't drive at the weekend.
          min={earliest}
          unavailable={{ weekday: [0, 6] }}
        />
      </div>
      <p className="text-sm text-neutral-muted">
        {day ? `Delivery on ${formatDate(day, locale)}.` : 'Choose a delivery day.'}
      </p>
    </div>
  );
}
