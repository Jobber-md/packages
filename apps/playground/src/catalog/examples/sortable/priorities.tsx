'use client';

import { useState } from 'react';

import { SortableHandle, SortableItem, SortableList } from '@jobber-space/components/sortable';

const titles: Record<string, string> = {
  invoices: 'Send the December invoices',
  onboarding: 'Onboard Ana Rusu',
  review: 'Review the retention script',
  report: 'Write the monthly report',
};

const titleOf = (key: string) => titles[key] ?? key;

export default function Priorities() {
  const [order, setOrder] = useState(Object.keys(titles));

  return (
    <div className="flex w-96 max-w-full flex-col gap-2">
      <SortableList
        value={order}
        onValueChange={setOrder}
        label={titleOf}
        render={<ol aria-label="Tasks by priority" />}
        className="flex flex-col gap-1"
      >
        {(keys) =>
          keys.map((key) => (
            <SortableItem
              key={key}
              value={key}
              render={<li />}
              className="flex items-center gap-2 rounded-md bg-neutral-subtle px-2 py-1.5 text-md text-neutral"
            >
              {/* Named by its task, so a screen reader knows which one it moves. */}
              <SortableHandle value={key} aria-label={`Move: ${titleOf(key)}`} />
              {titleOf(key)}
            </SortableItem>
          ))
        }
      </SortableList>
      <p className="text-sm text-neutral-muted">First up: {titleOf(order[0] ?? '')}</p>
    </div>
  );
}
