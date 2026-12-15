'use client';

import { useState } from 'react';

import { Button } from '@jobber-space/components/button';
import { toast } from '@jobber-space/components/toast';

const inbox = ['Ana Popescu', 'Ion Rusu', 'Maria Ceban'];

export default function Undo() {
  const [conversations, setConversations] = useState(inbox);

  function archive(name: string) {
    setConversations((current) => current.filter((item) => item !== name));
    toast({
      title: 'Conversation archived',
      description: name,
      action: {
        label: 'Undo',
        onAction: () =>
          setConversations((current) =>
            inbox.filter((item) => item === name || current.includes(item)),
          ),
      },
    });
  }

  return (
    <ul className="flex w-80 flex-col text-md text-neutral">
      {conversations.map((name) => (
        <li key={name} className="flex items-center justify-between border-b border-neutral py-2">
          {name}
          <Button size="sm" variant="ghost" tone="neutral" onClick={() => archive(name)}>
            Archive
          </Button>
        </li>
      ))}
    </ul>
  );
}
