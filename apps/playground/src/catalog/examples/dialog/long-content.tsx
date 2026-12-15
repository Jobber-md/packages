'use client';

import { Button } from '@jobber-space/components/button';
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@jobber-space/components/dialog';

const names = ['Ana Popescu', 'Ion Rusu', 'Elena Ciobanu', 'Victor Lungu', 'Maria Cojocaru'];

// Thirty invented attempts, more than a dialog's height holds.
const attempts = Array.from({ length: 30 }, (_, index) => ({
  id: index + 1,
  name: names[index % names.length],
  score: 55 + ((index * 7) % 45),
}));

export default function LongContent() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" tone="neutral" />}>
        Show all attempts
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Attempts</DialogTitle>
          <DialogDescription>Customer care basics, this month.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <ul className="flex flex-col">
            {attempts.map((attempt) => (
              <li
                key={attempt.id}
                className="flex justify-between border-t border-neutral py-2.5 text-md text-neutral first:border-t-0"
              >
                <span>{attempt.name}</span>
                <span className="text-neutral-muted">{attempt.score}%</span>
              </li>
            ))}
          </ul>
        </DialogBody>
        <DialogFooter>
          <DialogClose render={<Button />}>Close</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
