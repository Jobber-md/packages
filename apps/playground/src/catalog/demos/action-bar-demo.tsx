'use client';

import { ArchiveIcon, DownloadIcon } from 'lucide-react';
import { useState } from 'react';

import { ActionBar, ActionBarClear, ActionBarLabel } from '@jobber-space/components/action-bar';
import { Button } from '@jobber-space/components/button';
import { Checkbox } from '@jobber-space/components/checkbox';
import { CheckboxGroup } from '@jobber-space/components/checkbox-group';
import { Separator } from '@jobber-space/components/separator';

const invoices = [
  { value: 'inv-101', label: 'INV-101 · Ana Popescu' },
  { value: 'inv-102', label: 'INV-102 · Ion Rusu' },
  { value: 'inv-103', label: 'INV-103 · Maria Ceban' },
  { value: 'inv-104', label: 'INV-104 · Victor Lungu' },
];

/** A list whose chosen rows bring the bar up; its × or Escape lets go of them. */
export function ActionBarDemo({ archive }: { archive: boolean }) {
  const [chosen, setChosen] = useState(['inv-101', 'inv-102', 'inv-103']);
  // The bar keeps its last count while it fades out, not "0 chosen".
  const [count, setCount] = useState(chosen.length);

  if (chosen.length > 0 && count !== chosen.length) {
    setCount(chosen.length);
  }

  const label = `${count} chosen`;

  return (
    <div className="flex w-full max-w-2xl flex-col">
      <CheckboxGroup value={chosen} onValueChange={setChosen} aria-label="Invoices">
        {invoices.map((invoice) => (
          <label
            key={invoice.value}
            className="flex items-center gap-3 border-b border-neutral py-2 text-md text-neutral"
          >
            <Checkbox value={invoice.value} />
            {invoice.label}
          </label>
        ))}
      </CheckboxGroup>
      <ActionBar
        aria-label={label}
        open={chosen.length > 0}
        onOpenChange={(open) => {
          if (!open) {
            setChosen([]);
          }
        }}
      >
        <ActionBarLabel>{label}</ActionBarLabel>
        <Separator orientation="vertical" />
        <Button size="sm" variant="outline" tone="neutral">
          <DownloadIcon aria-hidden />
          Export
        </Button>
        {archive && (
          <Button size="sm" tone="danger">
            <ArchiveIcon aria-hidden />
            Archive
          </Button>
        )}
        <Separator orientation="vertical" />
        <ActionBarClear aria-label="Clear the selection" />
      </ActionBar>
    </div>
  );
}
