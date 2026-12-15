'use client';

import { PlusIcon } from 'lucide-react';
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
import { TextField } from '@jobber-space/form/fields/text-field';
import { useForm, useFormStore } from '@jobber-space/form/use-form';
import type { SubmitResult } from '@jobber-space/form/use-form';
import { useFormDialog } from '@jobber-space/form/use-form-dialog';

interface Values {
  name: string;
  email: string;
}

/*
 * A Standard Schema written by hand, so the example needs no schema library; an app gives its
 * zod, valibot or arktype schema in its place.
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

export default function NewMember() {
  const [open, setOpen] = useState(false);
  const [members, setMembers] = useState<Values[]>([
    { name: 'Ana Rusu', email: 'ana@example.com' },
  ]);

  const form = useForm(schema, {
    defaults: { name: '', email: '' },
    onSubmit: async (values): Promise<SubmitResult> => {
      // An app adds the member on its server here, which refuses an email it already has.
      if (members.some((member) => member.email === values.email)) {
        return {
          ok: false,
          error: { detail: 'Not added.', fields: { email: ['Already a member.'] } },
        };
      }

      setMembers((current) => [...current, values]);
      setOpen(false);

      return { ok: true };
    },
  });
  const pending = useFormStore(form, (state) => state.pending);
  // No `defaults`: every opening starts from the empty form it was made with.
  const dialog = useFormDialog(form, { onOpenChange: setOpen });

  return (
    <div className="flex w-80 flex-col gap-3">
      <ul className="flex flex-col gap-1 text-md text-neutral">
        {members.map((member) => (
          <li key={member.email}>
            {member.name} <span className="text-neutral-muted">{member.email}</span>
          </li>
        ))}
      </ul>
      <Dialog open={open} {...dialog.props}>
        <Button
          variant="outline"
          tone="neutral"
          className="self-start"
          onClick={() => setOpen(true)}
        >
          <PlusIcon aria-hidden />
          Add a member
        </Button>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add a member</DialogTitle>
          </DialogHeader>
          <Form {...form.props} className="mt-5">
            <TextField field={form.field('name')} label="Full name" autoComplete="off" required />
            <TextField
              field={form.field('email')}
              label="Email"
              type="email"
              autoComplete="off"
              required
            />
            <DialogFooter>
              <DialogClose render={<Button variant="outline" tone="neutral" />}>Cancel</DialogClose>
              <Button {...form.submit} disabled={pending}>
                Add
              </Button>
            </DialogFooter>
          </Form>
          <DiscardChangesDialog {...dialog.discard} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
