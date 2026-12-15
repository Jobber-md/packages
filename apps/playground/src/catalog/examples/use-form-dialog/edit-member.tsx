'use client';

import { useState } from 'react';

import { Button } from '@jobber-space/components/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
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
  title: string;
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
      const values = value as Values;

      return values.name.trim()
        ? { value: values }
        : { issues: [{ path: ['name'], message: 'Enter a name.' }] };
    },
  },
};

export default function EditMember() {
  const [open, setOpen] = useState(false);
  const [member, setMember] = useState<Values>({ name: 'Maria Lungu', title: 'Operator' });

  const form = useForm(schema, {
    defaults: member,
    onSubmit: async (values) => {
      // An app saves on its server here; saved, nothing is lost, so it closes without asking.
      setMember(values);
      setOpen(false);
      toast.success('Member saved', { description: values.name });
    },
  });
  const pending = useFormStore(form, (state) => state.pending);
  // The member saved last is what the next opening starts from.
  const dialog = useFormDialog(form, { onOpenChange: setOpen, defaults: member });

  return (
    <Dialog open={open} {...dialog.props}>
      <Button variant="outline" tone="neutral" onClick={() => setOpen(true)}>
        Edit {member.name}
      </Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit the member</DialogTitle>
          <DialogDescription>Change a field, then close: the dialog asks first.</DialogDescription>
        </DialogHeader>
        <Form {...form.props} className="mt-5">
          <TextField field={form.field('name')} label="Full name" autoComplete="off" required />
          <TextField field={form.field('title')} label="Job title" autoComplete="off" />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" tone="neutral" />}>Cancel</DialogClose>
            <Button {...form.submit} disabled={pending}>
              Save
            </Button>
          </DialogFooter>
        </Form>
        {/* Inside the content, so it stacks over the form. */}
        <DiscardChangesDialog {...dialog.discard} />
      </DialogContent>
    </Dialog>
  );
}
