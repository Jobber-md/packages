'use client';

import { CheckIcon, CopyIcon } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@jobber-space/components/button';
import { useCopy } from '@jobber-space/components/copy';
import { Tooltip, TooltipContent, TooltipTrigger } from '@jobber-space/components/tooltip';

const details = [
  { term: 'Email', value: 'ana@example.com', label: 'Copy the email' },
  { term: 'Invoice', value: 'INV-2041', label: 'Copy the invoice number' },
];

function CopyButton({ text, label }: { text: string; label: string }) {
  const { copied, copy } = useCopy();
  const [hovered, setHovered] = useState(false);
  const [saysCopied, setSaysCopied] = useState(false);
  // Open while it says "Copied" too: a touch screen has no hover to open it.
  const open = hovered || copied;

  // It changes its words only while it is open, not as it fades away.
  if (open && saysCopied !== copied) {
    setSaysCopied(copied);
  }

  return (
    <Tooltip
      type="label"
      closeOnPress={false}
      open={open}
      onOpenChange={setHovered}
      onOpenChangeComplete={(nowOpen) => {
        if (!nowOpen) {
          setSaysCopied(false);
        }
      }}
    >
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            tone="neutral"
            size="sm"
            aria-label={label}
            onClick={() => copy(text)}
          />
        }
      >
        {copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
      </TooltipTrigger>
      <TooltipContent>{saysCopied ? 'Copied' : label}</TooltipContent>
    </Tooltip>
  );
}

export default function CopyIconButton() {
  return (
    <dl className="grid w-80 grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-1 text-md">
      {details.map((detail) => (
        <div key={detail.term} className="contents">
          <dt className="text-neutral-muted">{detail.term}</dt>
          <dd className="font-mono text-neutral">{detail.value}</dd>
          <dd>
            <CopyButton text={detail.value} label={detail.label} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
