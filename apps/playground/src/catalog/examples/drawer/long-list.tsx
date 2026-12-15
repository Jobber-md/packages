'use client';

import { Button } from '@jobber-space/components/button';
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@jobber-space/components/drawer';

const topics = ['Order intake', 'A late delivery', 'A refund', 'Changing an address'];

// Twenty-four invented calls, more than the sheet's height holds.
const calls = Array.from({ length: 24 }, (_, index) => ({
  id: index + 1,
  topic: topics[index % topics.length],
  minutes: 2 + ((index * 3) % 9),
}));

export default function LongList() {
  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="outline" tone="neutral" />}>
        Calls to review
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Calls to review</DrawerTitle>
          <DrawerDescription>{calls.length} calls from this week.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <ul className="flex flex-col">
            {calls.map((call) => (
              <li
                key={call.id}
                className="flex flex-col border-t border-neutral py-2.5 first:border-t-0"
              >
                <span className="text-md text-neutral">Call {call.id}</span>
                <span className="text-sm text-neutral-muted">
                  {call.topic} · {call.minutes} min
                </span>
              </li>
            ))}
          </ul>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose render={<Button />}>Done</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
