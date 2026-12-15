'use client';

import { ArchiveIcon, DownloadIcon } from 'lucide-react';
import { useState } from 'react';

import { ActionBar, ActionBarClear, ActionBarLabel } from '@jobber-space/components/action-bar';
import { Button } from '@jobber-space/components/button';
import { Checkbox } from '@jobber-space/components/checkbox';
import { CheckboxGroup } from '@jobber-space/components/checkbox-group';
import { Separator } from '@jobber-space/components/separator';
import { toast } from '@jobber-space/components/toast';

const invoices = [
  { value: 'inv-101', label: 'INV-101 · Ana Popescu' },
  { value: 'inv-102', label: 'INV-102 · Ion Rusu' },
  { value: 'inv-103', label: 'INV-103 · Maria Ceban' },
  { value: 'inv-104', label: 'INV-104 · Victor Lungu' },
];

export default function BulkActions() {
  const [rows, setRows] = useState(invoices);
  const [chosen, setChosen] = useState<string[]>([]);
  // The bar keeps its last count while it fades out, rather than saying "0 chosen".
  const [count, setCount] = useState(0);

  if (chosen.length > 0 && count !== chosen.length) {
    setCount(chosen.length);
  }

  const label = `${count} chosen`;

  function archive() {
    const before = rows;
    const archived = chosen.length;

    setRows(rows.filter((row) => !chosen.includes(row.value)));
    setChosen([]);
    toast.success({
      title: `${archived} ${archived === 1 ? 'invoice' : 'invoices'} archived`,
      action: { label: 'Undo', onAction: () => setRows(before) },
    });
  }

  return (
    <div className="flex w-full max-w-2xl flex-col">
      <CheckboxGroup value={chosen} onValueChange={setChosen} aria-label="Invoices">
        {rows.map((invoice) => (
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
        <Button size="sm" tone="danger" onClick={archive}>
          <ArchiveIcon aria-hidden />
          Archive
        </Button>
        <Separator orientation="vertical" />
        <ActionBarClear aria-label="Clear the selection" />
      </ActionBar>
    </div>
  );
}
