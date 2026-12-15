'use client';

import { Tabs, TabsList, TabsPanel, TabsTab, TabsTabCount } from '@jobber-space/components/tabs';

type Status = 'open' | 'waiting' | 'closed';

// Invented support tickets.
const tickets: { id: number; subject: string; status: Status }[] = [
  { id: 1, subject: 'Parcel arrived damaged', status: 'open' },
  { id: 2, subject: 'Change the delivery address', status: 'open' },
  { id: 3, subject: 'Invoice for October', status: 'waiting' },
  { id: 4, subject: 'Refund not received', status: 'open' },
  { id: 5, subject: 'Wrong size sent', status: 'closed' },
];

const statuses: { value: Status; label: string }[] = [
  { value: 'open', label: 'Open' },
  { value: 'waiting', label: 'Waiting' },
  { value: 'closed', label: 'Closed' },
];

export default function Counts() {
  return (
    <Tabs defaultValue="open" className="w-full max-w-md">
      <TabsList aria-label="Tickets by status">
        {statuses.map((status) => (
          <TabsTab key={status.value} value={status.value}>
            {status.label}
            <TabsTabCount>
              {tickets.filter((ticket) => ticket.status === status.value).length}
            </TabsTabCount>
          </TabsTab>
        ))}
      </TabsList>
      {statuses.map((status) => (
        <TabsPanel key={status.value} value={status.value} className="pt-3">
          <ul className="flex flex-col gap-1 text-md">
            {tickets
              .filter((ticket) => ticket.status === status.value)
              .map((ticket) => (
                <li key={ticket.id} className="rounded-md border border-neutral px-3 py-2">
                  {ticket.subject}
                </li>
              ))}
          </ul>
        </TabsPanel>
      ))}
    </Tabs>
  );
}
