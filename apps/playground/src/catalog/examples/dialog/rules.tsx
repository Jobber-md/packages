'use client';

import { Button } from '@jobber-space/components/button';
import {
  Dialog,
  DialogClose,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@jobber-space/components/dialog';
import { toast } from '@jobber-space/components/toast';

const rules = [
  '20 questions, 30 minutes from the first one.',
  'You can go back to a question until you finish.',
  'A score of 70% or more passes.',
];

export default function Rules() {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>Start the test</DialogTrigger>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>Before you start</DialogTitle>
          <DialogDescription>Customer care basics, attempt 2 of 3.</DialogDescription>
        </DialogHeader>
        <ul className="mt-4 flex list-disc flex-col gap-1 ps-5 text-md text-neutral">
          {rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" tone="neutral" />}>Not now</DialogClose>
          <DialogClose render={<Button />} onClick={() => toast.success('The test has started')}>
            Start
          </DialogClose>
        </DialogFooter>
        <DialogCloseButton />
      </DialogContent>
    </Dialog>
  );
}
