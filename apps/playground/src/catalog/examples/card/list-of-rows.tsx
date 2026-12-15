'use client';

import { Card } from '@jobber-space/components/card';

const members = [
  { email: 'ana@example.com', name: 'Ana Rusu', role: 'Owner' },
  { email: 'ion@example.com', name: 'Ion Ceban', role: 'Editor' },
  { email: 'elena@example.com', name: 'Elena Popa', role: 'Viewer' },
];

export default function ListOfRows() {
  return (
    // Flush and divided: the rows reach the card's edges, a rule between each.
    <Card size="flush" divided render={<ul aria-label="Members" />} className="w-full max-w-md">
      {members.map((member) => (
        <li key={member.email} className="flex items-center justify-between gap-4 px-4 py-3">
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-md text-neutral">{member.name}</span>
            <span className="truncate text-sm text-neutral-muted">{member.email}</span>
          </span>
          <span className="shrink-0 text-sm text-neutral-muted">{member.role}</span>
        </li>
      ))}
    </Card>
  );
}
