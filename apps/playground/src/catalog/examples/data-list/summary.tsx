'use client';

import {
  DataList,
  DataListItem,
  DataListItemLabel,
  DataListItemValue,
} from '@jobber-space/components/data-list';

// An invented order's sums, in euros.
const lines = [
  { label: 'Items (3)', value: 184.5 },
  { label: 'Delivery', value: 6 },
  { label: 'Discount', value: -18.45 },
];

const euros = new Intl.NumberFormat('en', { style: 'currency', currency: 'EUR' });

const total = lines.reduce((sum, line) => sum + line.value, 0);

export default function Summary() {
  return (
    <DataList orientation="horizontal" className="w-full max-w-xs">
      {lines.map((line) => (
        <DataListItem key={line.label}>
          <DataListItemLabel>{line.label}</DataListItemLabel>
          <DataListItemValue className="text-end tabular-nums">
            {euros.format(line.value)}
          </DataListItemValue>
        </DataListItem>
      ))}
      <DataListItem>
        <DataListItemLabel>Total</DataListItemLabel>
        <DataListItemValue className="text-end font-medium tabular-nums">
          {euros.format(total)}
        </DataListItemValue>
      </DataListItem>
    </DataList>
  );
}
