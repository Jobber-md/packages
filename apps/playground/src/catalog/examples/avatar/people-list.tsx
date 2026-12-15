'use client';

import { Avatar, AvatarFallback } from '@jobber-space/components/avatar';
import { Status, StatusIndicator } from '@jobber-space/components/status';

const people = [
  { email: 'ana@example.com', name: 'Ana Rusu', initials: 'AR', active: true },
  { email: 'ion@example.com', name: 'Ion Ceban', initials: 'IC', active: true },
  { email: 'elena@example.com', name: 'Elena Popa', initials: 'EP', active: false },
];

export default function PeopleList() {
  return (
    <ul aria-label="Team" className="flex w-96 max-w-full flex-col gap-3">
      {people.map((person) => (
        <li key={person.email} className="flex items-center gap-3">
          <Avatar size="sm">
            <AvatarFallback>{person.initials}</AvatarFallback>
          </Avatar>
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-md text-neutral">{person.name}</span>
            <span className="truncate text-sm text-neutral-muted">{person.email}</span>
          </div>
          <Status tone={person.active ? 'success' : 'neutral'}>
            <StatusIndicator />
            {person.active ? 'Active' : 'Invited'}
          </Status>
        </li>
      ))}
    </ul>
  );
}
