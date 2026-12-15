'use client';

import { useState } from 'react';

import { Button } from '@jobber-space/components/button';
import { ScrollArea } from '@jobber-space/components/scroll-area';

const steps = [
  'Reading contacts.csv',
  'Found 248 rows',
  'Checking emails',
  '3 rows have no email: skipped',
  'Matching existing contacts',
  '41 contacts updated',
  '204 contacts added',
  'Done',
];

export default function ImportLog() {
  const [lines, setLines] = useState<string[]>([]);

  const running = lines.length > 0 && lines.length < steps.length;

  // An invented import: a line every half second, as a server would stream them.
  function run() {
    setLines([]);

    for (const [index, step] of steps.entries()) {
      setTimeout(() => setLines((current) => [...current, step]), (index + 1) * 500);
    }
  }

  return (
    <div className="flex w-80 flex-col gap-2">
      {/* It starts at the end and keeps each new line in view, until the reader scrolls up. */}
      <ScrollArea
        orientation="vertical"
        stickToEnd
        className="h-32 rounded-lg border border-neutral"
      >
        <ol
          role="log"
          aria-label="Import log"
          className="flex flex-col gap-1 p-3 font-mono text-sm"
        >
          {lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ol>
      </ScrollArea>
      <Button
        variant="outline"
        tone="neutral"
        disabled={running}
        onClick={run}
        className="self-start"
      >
        Import contacts
      </Button>
    </div>
  );
}
