'use client';

import { UserPlusIcon } from 'lucide-react';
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

/*
 * A Standard Schema written by hand, so the example needs no schema library; an app gives
 * its zod, valibot or arktype schema in its place.
 */
const schema = {
  '~standard': {
    version: 1 as const,
    vendor: 'example',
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

export default function WithAForm() {
  const [open, setOpen] = useState(false);

  const form = useForm(schema, {
    defaults: { name: '', email: '' },
    onSubmit: async () => {
      // A second of an invented request, as sending the invitation would take.
      await new Promise<void>((done) => setTimeout(done, 1000));

      return { ok: true };
    },
    onSuccess: (_result, { email }) => {
      toast.success(`Invitation sent to ${email}`);

      // Sent: nothing is lost, so it closes without asking.
      setOpen(false);
    },
  });
  const pending = useFormStore(form, (state) => state.pending);

  // Closing with changes asks first, and the form starts clean on the next opening.
  const dialog = useFormDialog(form, { onOpenChange: setOpen });

  return (
    <Dialog open={open} {...dialog.props}>
      <Button variant="outline" tone="neutral" onClick={() => setOpen(true)}>
        <UserPlusIcon aria-hidden />
        Invite a member
      </Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite a member</DialogTitle>
        </DialogHeader>
        <Form {...form.props} className="mt-5">
          <TextField field={form.field('name')} label="Full name" required />
          <TextField field={form.field('email')} label="Email" type="email" required />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" tone="neutral" />}>Cancel</DialogClose>
            <Button {...form.submit} disabled={pending}>
              Send the invitation
            </Button>
          </DialogFooter>
        </Form>
        <DiscardChangesDialog {...dialog.discard} />
      </DialogContent>
    </Dialog>
  );
}
