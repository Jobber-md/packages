'use client';

import { useEffect, useState } from 'react';

import { Avatar, AvatarFallback, AvatarSkeleton } from '@jobber-space/components/avatar';
import { Button } from '@jobber-space/components/button';
import { TextSkeleton } from '@jobber-space/components/skeleton';

const people = [
  { initials: 'AP', name: 'Ana Popescu', email: 'ana@example.com' },
  { initials: 'IR', name: 'Ion Rusu', email: 'ion@example.com' },
  { initials: 'MC', name: 'Maria Ceban', email: 'maria@example.com' },
];

export default function LoadingList() {
  const [loading, setLoading] = useState(true);

  // An invented request: the list comes a second and a half later.
  useEffect(() => {
    // While the list is shown there is nothing to wait for, so the timer is set only to load.
    const timer = loading ? setTimeout(() => setLoading(false), 1500) : undefined;

    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <div className="flex w-80 flex-col items-start gap-3">
      {/* The skeletons are hidden from screen readers: aria-busy says the list is loading. */}
      <ul aria-busy={loading} aria-label="Team" className="flex w-full flex-col gap-3">
        {people.map((person) => (
          <li key={person.email} className="flex items-center gap-3">
            {loading ? (
              <>
                <AvatarSkeleton />
                <div className="flex flex-1 flex-col gap-1">
                  <TextSkeleton className="w-32" />
                  <TextSkeleton size="text-sm" className="w-44" />
                </div>
              </>
            ) : (
              <>
                <Avatar>
                  <AvatarFallback>{person.initials}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                  <span className="text-md text-neutral">{person.name}</span>
                  <span className="text-sm text-neutral-muted">{person.email}</span>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
      <Button variant="ghost" tone="neutral" size="sm" onClick={() => setLoading(true)}>
        Load again
      </Button>
    </div>
  );
}
