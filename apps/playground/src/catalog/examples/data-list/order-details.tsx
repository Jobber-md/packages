'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@jobber-space/components/card';
import {
  DataList,
  DataListItem,
  DataListItemLabel,
  DataListItemValue,
} from '@jobber-space/components/data-list';

// An invented order, as a page about it would show its facts.
const order = [
  { label: 'Customer', value: 'Ana Popescu' },
  { label: 'Email', value: 'ana@example.com' },
  { label: 'Placed', value: '12 December 2026, 14:05' },
  { label: 'Delivery', value: 'Courier, 2–3 working days' },
];

export default function OrderDetails() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Order 10482</CardTitle>
      </CardHeader>
      <CardContent>
        <DataList>
          {order.map((fact) => (
            <DataListItem key={fact.label}>
              <DataListItemLabel>{fact.label}</DataListItemLabel>
              <DataListItemValue>{fact.value}</DataListItemValue>
            </DataListItem>
          ))}
        </DataList>
      </CardContent>
    </Card>
  );
}
