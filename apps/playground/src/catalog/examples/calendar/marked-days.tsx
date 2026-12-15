'use client';

import { useState } from 'react';

import { Calendar } from '@jobber-space/components/calendar';
import { formatDate } from '@jobber-space/components/date-picker';
import { useLocale } from '@jobber-space/components/locale';

/** Invented sessions of a training month, by day. */
const sessions: Record<string, string[]> = {
  '2027-03-03': ['Welcome call with Ana Rusu'],
  '2027-03-10': ['Product tour', 'Questions and answers'],
  '2027-03-17': ['Handling refunds'],
  '2027-03-24': ['Final review with Ion Popa'],
};

export default function MarkedDays() {
  const locale = useLocale();
  const [day, setDay] = useState<string>('2027-03-10');

  const agenda = sessions[day] ?? [];

  return (
    <div className="flex flex-wrap items-start gap-6">
      <div className="rounded-lg border border-neutral">
        <Calendar
          value={day}
          onValueChange={(next) => {
            // A day stays chosen: the agenda beside it always shows one.
            if (typeof next === 'string') {
              setDay(next);
            }
          }}
          marked={Object.keys(sessions)}
        />
      </div>
      <div className="flex w-56 flex-col gap-2">
        <p className="text-sm font-medium text-neutral">{formatDate(day, locale)}</p>
        {agenda.length > 0 ? (
          <ul className="flex flex-col gap-1 text-sm text-neutral">
            {agenda.map((session) => (
              <li key={session}>{session}</li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-neutral-muted">Nothing planned.</p>
        )}
      </div>
    </div>
  );
}
