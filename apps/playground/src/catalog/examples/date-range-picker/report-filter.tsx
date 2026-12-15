'use client';

import { useState } from 'react';

import { Button } from '@jobber-space/components/button';
import { DateRangePicker } from '@jobber-space/components/date-range-picker';
import type { DateRange, DateRangePreset } from '@jobber-space/components/date-range-picker';

/** A day counted from today, as an ISO date: `'2026-12-21'`. */
function daysFromToday(days: number) {
  const date = new Date();

  date.setDate(date.getDate() + days);

  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-');
}

/** The periods a report is most often read over, ending today. */
function recentPeriods(): DateRangePreset[] {
  const today = daysFromToday(0);

  return [
    { label: 'Today', value: { start: today, end: today } },
    { label: 'Last 7 days', value: { start: daysFromToday(-6), end: today } },
    { label: 'Last 30 days', value: { start: daysFromToday(-29), end: today } },
  ];
}

export default function ReportFilter() {
  // Read once: the periods don't move while the page is open.
  const [periods] = useState(recentPeriods);
  const [range, setRange] = useState<DateRange | null>(null);
  const [loads, setLoads] = useState(0);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {/*
         * The button commits on Apply, so the report below loads once per period, not on
         * each click in the calendar.
         */}
        <DateRangePicker
          trigger="button"
          presets={periods}
          months={2}
          value={range}
          onValueChange={(next) => {
            setRange(next);
            setLoads((count) => count + 1);
          }}
          clearable
        />
        <Button variant="outline" tone="neutral">
          Status: Any
        </Button>
        <Button variant="outline" tone="neutral">
          Owner: Anyone
        </Button>
      </div>
      <p className="text-sm text-neutral-muted">
        {range ? `Orders from ${range.start} to ${range.end}` : 'All orders'}, loaded {loads}{' '}
        {loads === 1 ? 'time' : 'times'}.
      </p>
    </div>
  );
}
