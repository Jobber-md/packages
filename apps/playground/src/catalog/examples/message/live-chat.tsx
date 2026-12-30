'use client';

import { SendIcon } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';

import { Button } from '@jobber-space/components/button';
import { Input } from '@jobber-space/components/input';
import { Message, MessageBubble, MessageHeader } from '@jobber-space/components/message';
import { ScrollArea } from '@jobber-space/components/scroll-area';

interface Line {
  id: number;
  mine: boolean;
  text: string;
}

const first: Line[] = [
  { id: 1, mine: false, text: 'Hello! How can I help you today?' },
  { id: 2, mine: true, text: 'Can I change the address of my order?' },
  { id: 3, mine: false, text: 'Of course. What is the new address?' },
];

export default function LiveChat() {
  const [lines, setLines] = useState(first);
  const [draft, setDraft] = useState('');

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const text = draft.trim();

    if (!text) {
      return;
    }

    setLines((current) => [...current, { id: current.length + 1, mine: true, text }]);
    setDraft('');

    // An invented answer a second later, as the other side would send one.
    setTimeout(() => {
      setLines((current) => [
        ...current,
        { id: current.length + 1, mine: false, text: 'Thank you, I’ve noted it.' },
      ]);
    }, 1000);
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      {/* Sticking to the end keeps the newest line in view until the reader scrolls up. */}
      <ScrollArea
        orientation="vertical"
        stickToEnd
        className="h-64 rounded-lg border border-neutral"
      >
        {/* A log: a screen reader hears each line as it's added. */}
        <ol role="log" aria-label="Chat with support" className="flex flex-col gap-1 p-3">
          {lines.map((line, index) => (
            <Message key={line.id} layout={line.mine ? 'end' : undefined} render={<li />}>
              {lines[index - 1]?.mine === line.mine ? null : (
                <MessageHeader>{line.mine ? 'You' : 'Support'}</MessageHeader>
              )}
              <MessageBubble tone={line.mine ? 'primary' : 'neutral'} size="sm">
                {line.text}
              </MessageBubble>
            </Message>
          ))}
        </ol>
      </ScrollArea>
      <form onSubmit={send} className="flex gap-2">
        <Input
          value={draft}
          onValueChange={setDraft}
          aria-label="Message"
          placeholder="Write a message"
          className="flex-1"
        />
        <Button type="submit" aria-label="Send">
          <SendIcon aria-hidden />
        </Button>
      </form>
    </div>
  );
}
