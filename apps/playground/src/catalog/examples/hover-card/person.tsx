'use client';

import { Avatar, AvatarFallback } from '@jobber-space/components/avatar';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@jobber-space/components/hover-card';

export default function Person() {
  return (
    <p className="text-md text-neutral">
      Assigned by{' '}
      <HoverCard>
        <HoverCardTrigger
          href="#maria-popescu"
          className="font-medium text-primary hover:underline"
        >
          Maria Popescu
        </HoverCardTrigger>
        <HoverCardContent className="flex gap-3">
          <Avatar>
            <AvatarFallback>MP</AvatarFallback>
          </Avatar>
          <div className="flex flex-col gap-0.5">
            <span className="text-md font-medium text-neutral">Maria Popescu</span>
            <span className="text-sm text-neutral-muted">Trainer · Customer care</span>
            <span className="text-sm text-neutral-muted">12 groups, 148 people</span>
          </div>
        </HoverCardContent>
      </HoverCard>{' '}
      on 12 November.
    </p>
  );
}
