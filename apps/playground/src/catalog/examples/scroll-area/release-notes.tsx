'use client';

import { ScrollArea } from '@jobber-space/components/scroll-area';

const releases = [
  { version: '2.4', date: '12 December', note: 'Calls can be transferred to another agent.' },
  { version: '2.3', date: '28 November', note: 'Transcripts are searchable by any word said.' },
  { version: '2.2', date: '14 November', note: 'A test can be retaken after a trainer’s review.' },
  { version: '2.1', date: '31 October', note: 'Invoices are emailed to the account’s owner.' },
  { version: '2.0', date: '17 October', note: 'A new look, and a dark theme.' },
  { version: '1.9', date: '3 October', note: 'Recordings are kept for a year.' },
  { version: '1.8', date: '19 September', note: 'Courses can be put in order by dragging.' },
];

export default function ReleaseNotes() {
  return (
    // The label makes the scroller a region a screen reader can find and scroll.
    <ScrollArea
      orientation="vertical"
      label="Release notes"
      className="h-64 w-80 rounded-lg border border-neutral"
    >
      <ol className="flex flex-col gap-3 p-3">
        {releases.map((release) => (
          <li key={release.version} className="flex flex-col gap-0.5">
            <span className="text-sm text-neutral-muted">
              {release.version} · {release.date}
            </span>
            <span className="text-md text-neutral">{release.note}</span>
          </li>
        ))}
      </ol>
    </ScrollArea>
  );
}
