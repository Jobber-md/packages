'use client';

import { useState } from 'react';

import { Calendar } from '@jobber-space/components/calendar';
import type { CalendarSize, CalendarValue } from '@jobber-space/components/calendar';

import { playgroundLocale } from '#/lib/locale';

import { calendarLabels } from './date-picker-demo';

/** A calendar with its value shown under it: a day, or a range of two clicks. */
export function CalendarDemo({
  size,
  mode,
  months,
  caption,
  weekends,
}: {
  size: CalendarSize | undefined;
  mode: 'single' | 'range';
  months: number;
  caption: 'selects' | 'label';
  weekends: boolean;
}) {
  const [value, setValue] = useState<CalendarValue>(null);

  const shown = Array.isArray(value) ? value.join('/') : (value ?? 'null');

  return (
    <div className="flex max-w-full flex-col gap-1.5">
      <div className="max-w-full overflow-x-auto rounded-lg border border-neutral">
        <Calendar
          locale={playgroundLocale}
          labels={calendarLabels}
          size={size}
          mode={mode}
          months={months}
          caption={caption}
          value={value}
          onValueChange={setValue}
          {...(weekends && { unavailable: { weekday: [0, 6] } })}
        />
      </div>
      <code className="text-xs text-neutral-muted">{shown}</code>
    </div>
  );
}
