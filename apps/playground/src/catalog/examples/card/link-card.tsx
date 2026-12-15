'use client';

import { Card, CardDescription, CardHeader, CardTitle } from '@jobber-space/components/card';

const courses = [
  { id: 'basics', title: 'Customer care basics', about: '12 questions · 20 minutes' },
  { id: 'returns', title: 'Returns and refunds', about: '8 steps · 35 minutes' },
];

export default function LinkCard() {
  return (
    <ul className="grid w-full max-w-lg gap-3 sm:grid-cols-2">
      {courses.map((course) => (
        <li key={course.id} className="flex">
          {/* The whole card is the link: it holds nothing else to press. An app gives its router's link. */}
          <Card
            render={({ children, ...props }) => (
              <a {...props} href={`#${course.id}`}>
                {children}
              </a>
            )}
            size="sm"
            className="flex-1 transition-colors duration-fast ease-out hover:bg-neutral-subtle-hover"
          >
            <CardHeader>
              <CardTitle>{course.title}</CardTitle>
              <CardDescription>{course.about}</CardDescription>
            </CardHeader>
          </Card>
        </li>
      ))}
    </ul>
  );
}
