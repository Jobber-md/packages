'use client';

import { Badge } from '@jobber-space/components/badge';

const sections = [
  { href: '#inbox', label: 'Inbox', count: 12 },
  { href: '#assigned', label: 'Assigned to me', count: 3 },
  { href: '#done', label: 'Done', count: 0 },
];

export default function Counts() {
  return (
    <nav aria-label="Tickets" className="flex w-64 flex-col gap-1">
      {sections.map((section) => (
        <a
          key={section.href}
          href={section.href}
          className="flex items-center justify-between gap-2 rounded-md px-3 py-2 text-md text-neutral hover:bg-neutral-subtle-hover"
        >
          {section.label}
          {/* An empty section shows no count, so the ones with work stand out. */}
          {section.count > 0 && (
            <Badge variant="solid" tone={section.label === 'Inbox' ? 'primary' : 'neutral'}>
              {section.count}
            </Badge>
          )}
        </a>
      ))}
    </nav>
  );
}
