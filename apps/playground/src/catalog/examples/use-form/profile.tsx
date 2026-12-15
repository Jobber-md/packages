'use client';

import { Button } from '@jobber-space/components/button';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { TextField } from '@jobber-space/form/fields/text-field';
import { useForm, useFormStore } from '@jobber-space/form/use-form';
import type { SubmitResult } from '@jobber-space/form/use-form';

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
        : { issues: [{ path: ['name'], message: 'Enter your name.' }] };
    },
  },
};

// An invented request of a second, as a save to a server takes, answered as an API client's.
function saveProfile(_values: Values) {
  return new Promise<SubmitResult>((done) => setTimeout(() => done({ ok: true }), 1000));
}

export default function Profile() {
  const form = useForm(schema, {
    defaults: { name: 'Ana Rusu', title: 'Support lead' },
    onSubmit: (values) => saveProfile(values),
    onSuccess: () => {
      toast.success('Profile saved');
    },
  });
  const pending = useFormStore(form, (state) => state.pending);
  const changed = useFormStore(form, (state) => state.changed);

  return (
    <Form {...form.props} className="w-80">
      <TextField field={form.field('name')} label="Full name" autoComplete="name" required />
      <TextField field={form.field('title')} label="Job title" autoComplete="organization-title" />
      <div className="flex items-center gap-3">
        {/* The button waits while the request is on its way, so the profile isn't sent twice. */}
        <Button {...form.submit} disabled={pending}>
          Save profile
        </Button>
        {changed ? <p className="text-sm text-neutral-muted">Unsaved changes</p> : null}
      </div>
    </Form>
  );
}
