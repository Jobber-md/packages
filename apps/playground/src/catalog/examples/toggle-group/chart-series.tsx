'use client';

import { useState } from 'react';

import { Toggle } from '@jobber-space/components/toggle';
import { ToggleGroup } from '@jobber-space/components/toggle-group';

const series = [
  { value: 'revenue', label: 'Revenue', total: '€48,200' },
  { value: 'costs', label: 'Costs', total: '€31,900' },
  { value: 'profit', label: 'Profit', total: '€16,300' },
];

export default function ChartSeries() {
  const [shown, setShown] = useState(['revenue', 'profit']);

  return (
    <div className="flex w-96 flex-col gap-3">
      <ToggleGroup
        variant="separate"
        multiple
        aria-label="Series shown"
        value={shown}
        onValueChange={setShown}
      >
        {series.map((item) => (
          <Toggle key={item.value} value={item.value}>
            {item.label}
          </Toggle>
        ))}
      </ToggleGroup>
      <dl className="grid grid-cols-[1fr_auto] gap-y-1 text-md">
        {series
          .filter((item) => shown.includes(item.value))
          .map((item) => (
            <div key={item.value} className="contents">
              <dt className="text-neutral-muted">{item.label}</dt>
              <dd className="text-neutral tabular-nums">{item.total}</dd>
            </div>
          ))}
      </dl>
    </div>
  );
}
