'use client';

import { chartSeriesColor } from '@jobber-space/components/chart';
import { ColumnChart } from '@jobber-space/components/chart-column';

// Invented change in revenue from the month before, in euros: some months fell.
const months = [
  { month: 'Jun', change: 4200 },
  { month: 'Jul', change: -1800 },
  { month: 'Aug', change: -3100 },
  { month: 'Sep', change: 5600 },
  { month: 'Oct', change: 2400 },
  { month: 'Nov', change: 7300 },
];

const euros = new Intl.NumberFormat('en', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
  signDisplay: 'exceptZero',
});

export default function Change() {
  return (
    <ColumnChart
      data={months}
      x="month"
      series={{ change: { label: 'Change', color: chartSeriesColor(0) } }}
      format={(value) => euros.format(value)}
      label="Revenue change by month"
      title="Revenue, change from the month before"
      className="w-full max-w-xl"
    />
  );
}
