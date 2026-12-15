'use client';

import { PencilIcon, Trash2Icon } from 'lucide-react';

import { Button } from '@jobber-space/components/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@jobber-space/components/tooltip';

const actions = [
  { label: 'Edit Ana Popescu', Icon: PencilIcon },
  { label: 'Remove Ana Popescu', Icon: Trash2Icon },
];

export default function RowActions() {
  return (
    <div className="flex w-80 items-center justify-between border-b border-neutral py-2 text-md text-neutral">
      Ana Popescu
      <div className="flex items-center gap-1">
        {actions.map(({ label, Icon }) => (
          // The tooltip shows the name the button already has, so it is its label, read once.
          <Tooltip key={label} type="label">
            <TooltipTrigger
              render={<Button variant="ghost" tone="neutral" size="sm" aria-label={label} />}
            >
              <Icon aria-hidden />
            </TooltipTrigger>
            <TooltipContent>{label}</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </div>
  );
}
