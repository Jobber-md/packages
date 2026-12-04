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
import { DiscardChangesDialog } from '@jobber-space/components/discard-changes';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { TextField } from '@jobber-space/form/fields/text-field';
import { useForm, useFormStore } from '@jobber-space/form/use-form';
import { useFormDialog } from '@jobber-space/form/use-form-dialog';

interface Values {
  name: string;
  email: string;
}

/* A Standard Schema written by hand, as on useForm's page. */
const schema = {
  '~standard': {
    version: 1 as const,
    vendor: 'playground',
    types: undefined as { input: Values; output: Values } | undefined,
    validate(value: unknown) {
      const { name, email } = value as Values;

      const issues = [
        !name.trim() && { path: ['name'], message: 'Enter a name.' },
        !/^\S+@\S+\.\S+$/.test(email) && {
          path: ['email'],
          message: 'Enter a full email address.',
        },
      ].filter((issue) => issue !== false);

      return issues.length > 0 ? { issues } : { value: value as Values };
    },
  },
};

/** A member edited in a dialog: what is saved becomes what the next opening starts from. */
export function UseFormDialogDemo() {
  const [open, setOpen] = useState(false);
  const [member, setMember] = useState<Values>({ name: 'Ana Rusu', email: 'ana@example.com' });

  const form = useForm(schema, {
    defaults: member,
    onSubmit: async (values) => {
      setMember(values);
      // Saved: nothing is lost, so it closes without asking.
      setOpen(false);
    },
    onSuccess: () => {
      toast.success('Member saved');
    },
  });
  const pending = useFormStore(form, (state) => state.pending);
  const dialog = useFormDialog(form, { onOpenChange: setOpen, defaults: member });

  return (
    <Dialog open={open} {...dialog.props}>
      <Button variant="outline" tone="neutral" onClick={() => setOpen(true)}>
        Edit {member.name}
      </Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit the member</DialogTitle>
        </DialogHeader>
        <Form {...form.props} className="mt-5">
          <TextField field={form.field('name')} label="Full name" required />
          <TextField field={form.field('email')} label="Email" type="email" required />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" tone="neutral" />}>Cancel</DialogClose>
            <Button {...form.submit} disabled={pending}>
              Save
            </Button>
          </DialogFooter>
        </Form>
        <DiscardChangesDialog {...dialog.discard} />
      </DialogContent>
    </Dialog>
  );
}
