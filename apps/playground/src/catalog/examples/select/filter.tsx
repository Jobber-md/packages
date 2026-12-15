'use client';

import { useState } from 'react';

import {
  Select,
  SelectClear,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectTriggerGroup,
} from '@jobber-space/components/select';

const tickets = [
  { id: 1, title: 'Printer offline on the second floor', status: 'open' },
  { id: 2, title: 'New laptop for Ana Rusu', status: 'pending' },
  { id: 3, title: 'VPN drops every hour', status: 'open' },
  { id: 4, title: 'Reset the wiki password', status: 'closed' },
];

const statuses = [
  { value: 'open', label: 'Open' },
  { value: 'pending', label: 'Pending' },
  { value: 'closed', label: 'Closed' },
];

// "All statuses" is a choice of its own, whose value is null: the filter is off.
const items = [{ value: null, label: 'All statuses' }, ...statuses];

export default function Filter() {
  const [status, setStatus] = useState<string | null>(null);

  const shown = status === null ? tickets : tickets.filter((ticket) => ticket.status === status);

  return (
    <div className="flex w-96 flex-col gap-3">
      <Select items={items} value={status} onValueChange={setStatus}>
        <SelectTriggerGroup className="w-48">
          <SelectTrigger aria-label="Status" />
          {/* Beside the null option, the clear button shows only while a real status is chosen. */}
          {status === null ? null : <SelectClear aria-label="Show all statuses" />}
        </SelectTriggerGroup>
        <SelectContent>
          <SelectItem value={null} count={tickets.length}>
            All statuses
          </SelectItem>
          {statuses.map((item) => (
            <SelectItem
              key={item.value}
              value={item.value}
              count={tickets.filter((ticket) => ticket.status === item.value).length}
            >
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <ul className="flex flex-col gap-1 text-md text-neutral">
        {shown.map((ticket) => (
          <li key={ticket.id}>{ticket.title}</li>
        ))}
      </ul>
    </div>
  );
}
