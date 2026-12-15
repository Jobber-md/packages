'use client';

import { useState } from 'react';

import { todayDate } from '@jobber-space/components/date';
import { DateRangePicker, formatDateRange } from '@jobber-space/components/date-range-picker';
import type { DateRange } from '@jobber-space/components/date-range-picker';
import { Field, FieldDescription, FieldLabel } from '@jobber-space/components/field';
import { useLocale } from '@jobber-space/components/locale';

export default function TimeOff() {
  const locale = useLocale();
  const [range, setRange] = useState<DateRange | null>(null);
  // Read once: the earliest day doesn't move while the page is open.
  const [today] = useState(todayDate);

  return (
    <Field className="w-72">
      <FieldLabel>Time off</FieldLabel>
      {/* Two months side by side, as a holiday often runs over the turn of one. */}
      <DateRangePicker value={range} onValueChange={setRange} months={2} min={today} clearable />
      <FieldDescription>
        {range ? `Away ${formatDateRange(range, locale)}.` : 'Choose the first and the last day.'}
      </FieldDescription>
    </Field>
  );
}
