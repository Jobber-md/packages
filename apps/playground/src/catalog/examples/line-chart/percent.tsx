'use client';

import { LineChart } from '@jobber-space/components/chart-line';

// Invented share of carts that became orders, by day; the shop was closed on Nov 6 and 7.
const days = [
  { day: 'Nov 1', rate: 3.2 },
  { day: 'Nov 2', rate: 3.6 },
  { day: 'Nov 3', rate: 2.9 },
  { day: 'Nov 4', rate: 3.1 },
  { day: 'Nov 5', rate: 3.4 },
  { day: 'Nov 6', rate: null },
  { day: 'Nov 7', rate: null },
  { day: 'Nov 8', rate: 4.1 },
  { day: 'Nov 9', rate: 4.4 },
  { day: 'Nov 10', rate: 3.8 },
  { day: 'Nov 11', rate: 4.0 },
  { day: 'Nov 12', rate: 4.6 },
];

export default function Percent() {
  return (
    <LineChart
      data={days}
      x="day"
      // A role, not a category colour: the rate is good news when it goes up.
      series={{ rate: { label: 'Conversion', color: 'var(--bg-success)' } }}
      format={(value) => `${value} %`}
      dots
      label="Conversion by day"
      title="Conversion"
      className="w-full max-w-xl"
    />
  );
}
