'use client';

import { ScrollFade } from '@jobber-space/components/scroll-fade';

const rows = Array.from({ length: 14 }, (_, index) => ({
  id: index + 1,
  email: `contact${index + 1}@example.com`,
}));

export default function CappedList() {
  return (
    // The frame goes on an element around it: the fade would mask the box's own border too.
    <div className="w-80 rounded-md border border-neutral">
      <ScrollFade orientation="vertical" className="max-h-48 p-3">
        <ul aria-label="Imported contacts" className="flex flex-col gap-2 text-md text-neutral">
          {rows.map((row) => (
            <li key={row.id}>{row.email}</li>
          ))}
        </ul>
      </ScrollFade>
    </div>
  );
}
