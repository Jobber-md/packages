'use client';

import { HoverCard, HoverCardContent, HoverCardTrigger } from '@jobber-space/components/hover-card';

const materials = [
  {
    id: 'greeting',
    title: 'Greeting the caller',
    summary: 'The first ten seconds: the name, the company, an offer to help.',
    updated: 'Updated 3 days ago · 4 min read',
  },
  {
    id: 'returns',
    title: 'Returns and refunds',
    summary: 'What can be returned, by when, and how the money goes back.',
    updated: 'Updated last week · 7 min read',
  },
  {
    id: 'escalation',
    title: 'When to escalate',
    summary: 'The calls a team lead takes over, and how to hand one on.',
    updated: 'Updated in October · 5 min read',
  },
];

export default function InAList() {
  return (
    <ul className="flex flex-col gap-2">
      {materials.map((material) => (
        <li key={material.id}>
          <HoverCard>
            <HoverCardTrigger
              href={`#${material.id}`}
              className="text-md font-medium text-primary hover:underline"
            >
              {material.title}
            </HoverCardTrigger>
            <HoverCardContent side="right" align="start" className="flex w-72 flex-col gap-1">
              <span className="text-md font-medium text-neutral">{material.title}</span>
              <span className="text-sm text-neutral">{material.summary}</span>
              <span className="text-sm text-neutral-muted">{material.updated}</span>
            </HoverCardContent>
          </HoverCard>
        </li>
      ))}
    </ul>
  );
}
