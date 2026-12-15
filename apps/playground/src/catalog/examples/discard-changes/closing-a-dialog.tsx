'use client';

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
import { DiscardChangesDialog, useDiscardGuard } from '@jobber-space/components/discard-changes';
import { Field, FieldLabel } from '@jobber-space/components/field';
import { Input } from '@jobber-space/components/input';
import { toast } from '@jobber-space/components/toast';

export default function ClosingADialog() {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState('Hotline, wave 3');
  const [name, setName] = useState(saved);
  const guard = useDiscardGuard(name !== saved);

  return (
    <Dialog
      open={open}
      onOpenChange={guard.onOpenChange((next) => {
        setOpen(next);

        // Whatever closed it, the next opening starts from the saved name.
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
        </Field>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" tone="neutral" />}>Cancel</DialogClose>
          <Button
            onClick={() => {
              // Saved: nothing is lost, so it closes without asking.
              setSaved(name);
              setOpen(false);
              toast.success('Group renamed');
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
