'use client';

import { Badge } from '@jobber-space/components/badge';

const courses = [
  { id: 'returns', title: 'Returns and refunds', steps: '8 steps', badge: 'Mandatory' },
  { id: 'telesales', title: 'Telesales: up-sell scripts', steps: '5 steps', badge: 'New' },
  { id: 'retention', title: 'Retention calls', steps: '6 steps', badge: null },
];

export default function BesideTitle() {
  return (
    <ul className="flex w-96 max-w-full flex-col gap-3">
      {courses.map((course) => (
        <li key={course.id} className="flex flex-col gap-0.5">
          <span className="flex items-center gap-2">
            <span className="text-md font-medium text-neutral">{course.title}</span>
            {course.badge === 'New' && <Badge tone="primary">New</Badge>}
            {course.badge === 'Mandatory' && <Badge tone="warning">Mandatory</Badge>}
          </span>
          <span className="text-sm text-neutral-muted">{course.steps}</span>
        </li>
      ))}
    </ul>
  );
}
