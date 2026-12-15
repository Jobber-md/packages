'use client';

import { ListFilterIcon } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@jobber-space/components/button';
import { Checkbox } from '@jobber-space/components/checkbox';
import { CheckboxGroup } from '@jobber-space/components/checkbox-group';
import { FieldLegend, FieldSet } from '@jobber-space/components/fieldset';
import {
  Popover,
  PopoverContent,
  PopoverFooter,
  PopoverTrigger,
} from '@jobber-space/components/popover';

const statuses = [
  { value: 'assigned', label: 'Assigned' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'passed', label: 'Passed' },
  { value: 'failed', label: 'Failed' },
];

export default function Filter() {
  const [open, setOpen] = useState(false);
  const [applied, setApplied] = useState<string[]>([]);

  // The choice in the popover counts only once applied, so closing it changes nothing.
  const [draft, setDraft] = useState<string[]>([]);

  return (
    <div className="flex items-center gap-3">
      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next);

          if (next) {
            setDraft(applied);
          }
        }}
      >
        <PopoverTrigger render={<Button variant="outline" tone="neutral" />}>
          <ListFilterIcon aria-hidden />
          Status{applied.length > 0 ? ` (${applied.length})` : ''}
        </PopoverTrigger>
        <PopoverContent align="start" className="w-56">
          <FieldSet>
            <FieldLegend>Status</FieldLegend>
            <CheckboxGroup value={draft} onValueChange={setDraft}>
              {statuses.map((status) => (
                <label key={status.value} className="flex items-center gap-2 text-md text-neutral">
                  <Checkbox value={status.value} />
                  {status.label}
                </label>
              ))}
            </CheckboxGroup>
          </FieldSet>
          <PopoverFooter>
            <Button variant="ghost" tone="neutral" size="sm" onClick={() => setDraft([])}>
              Clear
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setApplied(draft);
                setOpen(false);
              }}
            >
              Apply
            </Button>
          </PopoverFooter>
        </PopoverContent>
      </Popover>
      <span className="text-sm text-neutral-muted">
        {applied.length > 0
          ? `Showing: ${statuses
              .filter((status) => applied.includes(status.value))
              .map((status) => status.label.toLowerCase())
              .join(', ')}`
          : 'Showing every status'}
      </span>
    </div>
  );
}
