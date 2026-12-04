'use client';

import Link from 'next/link';
import { useState } from 'react';

import { Button } from '@jobber-space/components/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@jobber-space/components/dialog';
import {
  DiscardChangesDialog,
  useDiscardGuard,
  useLeaveGuard,
} from '@jobber-space/components/discard-changes';
import { Field, FieldDescription, FieldLabel } from '@jobber-space/components/field';
import { Input } from '@jobber-space/components/input';
import { TextLink } from '@jobber-space/components/text-link';
import { Textarea } from '@jobber-space/components/textarea';

/** A dialog's form whose close asks while the name differs from the saved one. */
function DialogGuardDemo() {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState('Hotline, wave 3');
  const [name, setName] = useState(saved);
  const guard = useDiscardGuard(name !== saved);

  return (
    <Dialog
      open={open}
      onOpenChange={guard.onOpenChange((next) => {
        setOpen(next);
        setName(saved);
      })}
    >
      <Button variant="outline" tone="neutral" onClick={() => setOpen(true)}>
        Rename the group
      </Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rename the group</DialogTitle>
        </DialogHeader>
        <Field className="mt-5">
          <FieldLabel>Name</FieldLabel>
          <Input value={name} onValueChange={setName} />
          <FieldDescription>Change it, then press Escape, Cancel or outside.</FieldDescription>
        </Field>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" tone="neutral" />}>Cancel</DialogClose>
          <Button
            onClick={() => {
              // Saved: nothing is lost, so it closes without asking.
              setSaved(name);
              setOpen(false);
            }}
          >
            Save
          </Button>
        </DialogFooter>
        <DiscardChangesDialog {...guard.dialog} />
      </DialogContent>
    </Dialog>
  );
}

/** A page's own editor: while its note differs from the saved one, its links ask first. */
function LeaveGuardDemo() {
  const [saved, setSaved] = useState('');
  const [note, setNote] = useState('');
  const leave = useLeaveGuard(note !== saved);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Field>
        <FieldLabel>Note</FieldLabel>
        <Textarea
          value={note}
          onValueChange={setNote}
          placeholder="Type something, then follow a link"
        />
      </Field>
      <div className="flex items-center gap-3">
        <Button size="sm" disabled={note === saved} onClick={() => setSaved(note)}>
          Save
        </Button>
        <span className="text-sm text-neutral-muted">
          {note === saved ? 'Nothing unsaved' : 'Unsaved changes'}
        </span>
      </div>
      <p className="text-sm text-neutral-muted">
        Go to <TextLink render={<Link href="/components/button" />}>Button</TextLink> or{' '}
        <TextLink render={<Link href="/components/dialog" />}>Dialog</TextLink>; a new tab (⌘-click)
        doesn’t ask.
      </p>
      <DiscardChangesDialog {...leave.dialog} />
    </div>
  );
}

export function DiscardChangesDemo({ guard }: { guard: 'dialog' | 'page' }) {
  return guard === 'dialog' ? <DialogGuardDemo /> : <LeaveGuardDemo />;
}
