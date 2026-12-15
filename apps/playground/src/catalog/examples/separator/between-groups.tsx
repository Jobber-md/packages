'use client';

import { Separator } from '@jobber-space/components/separator';

const lines = [
  { name: 'Team plan, 5 places', amount: '€ 60.00' },
  { name: 'Extra storage, 50 GB', amount: '€ 8.00' },
];

export default function BetweenGroups() {
  return (
    <section aria-label="Order summary" className="flex w-80 flex-col gap-3 text-md text-neutral">
      <ul className="flex flex-col gap-2">
        {lines.map((line) => (
          <li key={line.name} className="flex justify-between gap-4">
            {line.name}
            <span className="tabular-nums">{line.amount}</span>
          </li>
        ))}
      </ul>
      <Separator />
      <p className="flex justify-between gap-4 font-medium">
        Total a month
        <span className="tabular-nums">€ 68.00</span>
      </p>
    </section>
  );
}
