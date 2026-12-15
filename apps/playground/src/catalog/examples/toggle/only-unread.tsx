'use client';

import { useState } from 'react';

import { Toggle } from '@jobber-space/components/toggle';

const conversations = [
  { id: 1, name: 'Ana Popescu', unread: true },
  { id: 2, name: 'Ion Rusu', unread: false },
  { id: 3, name: 'Maria Ceban', unread: true },
  { id: 4, name: 'Victor Lungu', unread: false },
];

export default function OnlyUnread() {
  const [onlyUnread, setOnlyUnread] = useState(false);
  const shown = onlyUnread ? conversations.filter((item) => item.unread) : conversations;

  return (
    <div className="flex w-80 flex-col gap-2">
      <Toggle pressed={onlyUnread} onPressedChange={setOnlyUnread} className="self-start">
        Only unread
      </Toggle>
      <ul className="text-md text-neutral">
        {shown.map((item) => (
          <li key={item.id} className="border-b border-neutral py-2">
            {item.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
