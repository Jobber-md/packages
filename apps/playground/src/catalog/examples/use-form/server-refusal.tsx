'use client';

import { Button } from '@jobber-space/components/button';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { TextField } from '@jobber-space/form/fields/text-field';
import { useForm, useFormStore } from '@jobber-space/form/use-form';
import type { SubmitResult } from '@jobber-space/form/use-form';

interface Values {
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
      const values = value as Values;

      return /^\S+@\S+\.\S+$/.test(values.email)
        ? { value: values }
        : { issues: [{ path: ['email'], message: 'Enter a full email address.' }] };
    },
  },
};

const members = ['ana@example.com', 'ion@example.com'];

/*
 * An invented server, answering as an API client does: a problem whose `fields` say what is
 * wrong with which value. Only the server knows who is already a member.
 */
async function invite({ email }: Values): Promise<SubmitResult> {
  await new Promise((done) => setTimeout(done, 500));

  if (members.includes(email.toLowerCase())) {
    return {
      ok: false,
      error: {
        detail: 'The invitation was not sent.',
        fields: { email: ['This person is already a member.'] },
      },
    };
  }

  return { ok: true };
}

export default function ServerRefusal() {
  const form = useForm(schema, {
    defaults: { email: 'ana@example.com' },
    onSubmit: (values) => invite(values),
    onSuccess: () => {
      toast.success('Invitation sent');
    },
  });
  const pending = useFormStore(form, (state) => state.pending);

  return (
    <Form {...form.props} className="w-80">
      <TextField
        field={form.field('email')}
        label="Email"
        type="email"
        autoComplete="off"
        description="Ana and Ion are already members."
        required
      />
      <Button {...form.submit} disabled={pending} className="self-start">
        Invite
      </Button>
    </Form>
  );
}
