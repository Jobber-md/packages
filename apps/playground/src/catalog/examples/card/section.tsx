'use client';

import {
  Card,
  CardAction,
  CardContent,
  CardCount,
  CardHeader,
  CardTitle,
} from '@jobber-space/components/card';

const tests = [
  { id: 'basics', title: 'Customer care basics', due: 'Due Friday' },
  { id: 'returns', title: 'Returns and refunds', due: 'Due next week' },
  { id: 'telesales', title: 'Telesales: up-sell scripts', due: 'No due date' },
];

export default function Section() {
  return (
    // The title names the card, so a screen reader finds it among the page's regions.
    <Card aria-labelledby="assigned-tests" className="w-full max-w-md">
      <CardHeader>
        <CardTitle level={2} id="assigned-tests">
          Assigned tests <CardCount>{tests.length}</CardCount>
        </CardTitle>
        <CardAction>
          <a href="#tests" className="text-sm text-primary hover:underline">
            All tests
          </a>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col gap-2 text-md">
          {tests.map((test) => (
            <li key={test.id} className="flex justify-between gap-4">
              <span className="text-neutral">{test.title}</span>
              <span className="shrink-0 text-sm text-neutral-muted">{test.due}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
