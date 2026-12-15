'use client';

import { chartSeriesColor } from '@jobber-space/components/chart';
import { LineChart } from '@jobber-space/components/chart-line';

// Invented visitors to a shop's site by day, this month and the month before.
const days = Array.from({ length: 30 }, (_, index) => {
  const weekend = index % 7 === 5 || index % 7 === 6;
  const base = weekend ? 620 : 940;

  return {
    day: `Nov ${index + 1}`,
    thisMonth: base + ((index * 53) % 240) + index * 6,
    lastMonth: base + ((index * 37) % 200),
  };
});

export default function Usage() {
  return (
    <LineChart
      data={days}
      x="day"
      series={{
        thisMonth: { label: 'November', color: chartSeriesColor(0) },
        lastMonth: { label: 'October', color: chartSeriesColor(1) },
      }}
      integer
      label="Visitors by day"
      title="Visitors"
      description="November against October"
      className="w-full max-w-2xl"
    />
  );
}
