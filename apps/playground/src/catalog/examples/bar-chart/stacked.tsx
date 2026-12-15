'use client';

import { chartSeriesColor } from '@jobber-space/components/chart';
import { BarChart } from '@jobber-space/components/chart-bar';

// Invented support tickets by topic, split by the channel they came in on.
const topics = [
  { topic: 'Billing and invoices', email: 42, chat: 35, phone: 18 },
  { topic: 'Signing in', email: 12, chat: 41, phone: 9 },
  { topic: 'Shipping and returns', email: 28, chat: 22, phone: 25 },
  { topic: 'Product questions', email: 15, chat: 19, phone: 6 },
];

export default function Stacked() {
  return (
    <BarChart
      data={topics}
      x="topic"
      series={{
        email: { label: 'Email', color: chartSeriesColor(0) },
        chat: { label: 'Chat', color: chartSeriesColor(1) },
        phone: { label: 'Phone', color: chartSeriesColor(2) },
      }}
      stacked
      integer
      label="Tickets by topic"
      title="Tickets by topic"
      description="This month, by channel"
      className="w-full max-w-xl"
    />
  );
}
