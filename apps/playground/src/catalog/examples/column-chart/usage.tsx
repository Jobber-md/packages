'use client';

import { chartSeriesColor } from '@jobber-space/components/chart';
import { ColumnChart } from '@jobber-space/components/chart-column';

// Invented orders by week of November, online and in the shop.
const weeks = [
  { week: 'Nov 1–7', online: 184, shop: 122 },
  { week: 'Nov 8–14', online: 201, shop: 118 },
  { week: 'Nov 15–21', online: 236, shop: 131 },
  { week: 'Nov 22–28', online: 312, shop: 164 },
  { week: 'Nov 29–30', online: 97, shop: 41 },
];

export default function Usage() {
  return (
    <ColumnChart
      data={weeks}
      x="week"
      series={{
        online: { label: 'Online', color: chartSeriesColor(0) },
        shop: { label: 'In the shop', color: chartSeriesColor(1) },
      }}
      integer
      label="Orders by week"
      title="Orders in November"
      className="w-full max-w-xl"
    />
  );
}
