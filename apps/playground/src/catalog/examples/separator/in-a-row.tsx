'use client';

import { Separator } from '@jobber-space/components/separator';

export default function InARow() {
  return (
    <div className="flex flex-col gap-1">
      <h3 className="text-md font-medium text-neutral">Customer care basics</h3>
      <div className="flex items-center gap-2 text-sm text-neutral-muted">
        <span>12 questions</span>
        {/* Only a line for the eye: a screen reader reads the facts one after another. */}
        <Separator orientation="vertical" decorative className="h-3 self-center" />
        <span>20 minutes</span>
        <Separator orientation="vertical" decorative className="h-3 self-center" />
        <span>Mandatory</span>
      </div>
    </div>
  );
}
