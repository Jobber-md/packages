'use client';

import { chartSeriesColor } from '@jobber-space/components/chart';
import { BarChart } from '@jobber-space/components/chart-bar';

// Invented reasons customers gave for cancelling, last quarter.
const reasons = [
  { reason: 'Too expensive for what we use', cancellations: 48 },
  { reason: 'Moved to another provider after a free trial', cancellations: 31 },
  { reason: 'Missing a feature we needed', cancellations: 27 },
  { reason: 'Closed the business', cancellations: 12 },
  { reason: 'Other', cancellations: 9 },
];

export default function Usage() {
  return (
    <BarChart
      data={reasons}
      x="reason"
      series={{ cancellations: { label: 'Cancellations', color: chartSeriesColor(0) } }}
      integer
      label="Cancellations by reason"
      title="Why customers cancelled"
      description="July to September"
      className="w-full max-w-xl"
    />
  );
}
