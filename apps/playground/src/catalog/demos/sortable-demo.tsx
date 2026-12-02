'use client';

import { GripVerticalIcon } from 'lucide-react';
import { useId, useState } from 'react';

import { Card, CardContent, CardTitle } from '@jobber-space/components/card';
import {
  Sortable,
  SortableGroup,
  SortableHandle,
  SortableItem,
} from '@jobber-space/components/sortable';
import type { SortableValue } from '@jobber-space/components/sortable';

const groups: Record<string, string> = { day1: 'Day 1', day2: 'Day 2', day3: 'Day 3' };

const titles: Record<string, string> = {
  greet: 'Greeting the caller',
  script: 'The order-taking script',
  crm: 'Filling in the CRM card',
  escalate: 'When to escalate',
  close: 'Closing the call',
};

/** A course's steps in days: drag a handle, or Space and the arrows on it. */
export function SortableDemo({ disabled }: { disabled: boolean }) {
  const hint = useId();
  const [value, setValue] = useState<SortableValue>({
    day1: ['greet', 'script'],
    day2: ['crm', 'escalate', 'close'],
    day3: [],
  });
  const [draft, setDraft] = useState<SortableValue | null>(null);

  const shown = draft ?? value;

  return (
    <Sortable
      value={value}
      onValueChange={setValue}
      onDraftChange={setDraft}
      disabled={disabled}
      label={(key) => titles[key]}
      groupLabel={(group) => groups[group]}
      className="flex w-96 max-w-full flex-col gap-3"
    >
      <p id={hint} className="text-sm text-neutral-muted">
        Drag a handle, or focus it: Space picks the step up, ↑ ↓ move it, ← → take it to the next
        day, Space puts it down, Escape puts it back.
      </p>
      {Object.entries(shown).map(([group, keys]) => (
        <SortableGroup key={group} value={group} render={<Card size="sm" />} className="gap-2">
          <CardTitle className="text-md">{groups[group]}</CardTitle>
          <CardContent className="p-0">
            {keys.length === 0 ? (
              <p className="rounded-md border border-dashed border-neutral px-3 py-3 text-center text-sm text-neutral-muted">
                Nothing here: drag a step in.
              </p>
            ) : (
              <ol className="flex flex-col gap-1">
                {keys.map((key) => (
                  <SortableItem key={key} value={key} render={<li />} className="group/step">
                    <div className="flex items-center gap-2 rounded-md border border-transparent bg-neutral-subtle px-2 py-1.5 text-md text-neutral group-data-drag-preview/step:shadow-overlay group-data-dragging/step:opacity-50 group-data-moving/step:border-primary">
                      <SortableHandle
                        value={key}
                        aria-label={`Move: ${titles[key]}`}
                        aria-describedby={hint}
                        className="rounded-sm text-neutral-subtle focus-ring"
                      >
                        <GripVerticalIcon className="size-icon-md" aria-hidden />
                      </SortableHandle>
                      {titles[key]}
                    </div>
                  </SortableItem>
                ))}
              </ol>
            )}
          </CardContent>
        </SortableGroup>
      ))}
    </Sortable>
  );
}
