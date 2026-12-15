'use client';

import { LayoutGridIcon, ListIcon } from 'lucide-react';
import { useState } from 'react';

import { Toggle } from '@jobber-space/components/toggle';
import { ToggleGroup } from '@jobber-space/components/toggle-group';

type View = 'list' | 'grid';

const customers = ['Ana Popescu', 'Ion Rusu', 'Maria Ceban', 'Victor Lungu'];

export default function ViewSwitcher() {
  const [view, setView] = useState<View>('list');

  return (
    <div className="flex w-96 flex-col gap-3">
      <ToggleGroup<View>
        aria-label="View"
        value={[view]}
        onValueChange={([next]) => {
          // Segmented, so one view always stays pressed and the new value has it.
          if (next) {
            setView(next);
          }
        }}
        className="self-end"
      >
        <Toggle value="list" aria-label="List">
          <ListIcon aria-hidden />
        </Toggle>
        <Toggle value="grid" aria-label="Grid">
          <LayoutGridIcon aria-hidden />
        </Toggle>
      </ToggleGroup>
      <ul
        className={
          view === 'grid' ? 'grid grid-cols-2 gap-2 text-md' : 'flex flex-col gap-2 text-md'
        }
      >
        {customers.map((name) => (
          <li key={name} className="rounded-md border border-neutral px-3 py-2 text-neutral">
            {name}
          </li>
        ))}
      </ul>
    </div>
  );
}
