'use client';

import { useState } from 'react';

import { Calendar } from '@jobber-space/components/calendar';
import { addDays, formatDate, todayDate } from '@jobber-space/components/date';
import { useLocale } from '@jobber-space/components/locale';

export default function DeliveryDay() {
  const locale = useLocale();
  const [day, setDay] = useState<string | null>(null);
  // Read once: the earliest day doesn't move while the page is open.
  const [earliest] = useState(() => addDays(todayDate(), 2));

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
