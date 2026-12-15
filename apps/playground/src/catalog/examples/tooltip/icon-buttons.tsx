'use client';

import { BoldIcon, ItalicIcon, LinkIcon, ListIcon } from 'lucide-react';

import { Button } from '@jobber-space/components/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@jobber-space/components/tooltip';

const tools = [
  { label: 'Bold', icon: BoldIcon },
  { label: 'Italic', icon: ItalicIcon },
  { label: 'Link', icon: LinkIcon },
  { label: 'Bulleted list', icon: ListIcon },
];

export default function IconButtons() {
  return (
    <div className="flex items-center gap-1">
      {tools.map((tool) => (
        // The tooltip says what the button's aria-label already does: a label, not heard twice.
        <Tooltip key={tool.label} type="label">
          <TooltipTrigger
            render={<Button variant="ghost" tone="neutral" size="sm" aria-label={tool.label} />}
          >
            <tool.icon aria-hidden />
          </TooltipTrigger>
          <TooltipContent>{tool.label}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}
