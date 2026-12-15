'use client';

import { Button } from '@jobber-space/components/button';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { TextField } from '@jobber-space/form/fields/text-field';
import { useForm, useFormStore } from '@jobber-space/form/use-form';

interface Values {
  team: string;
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

      return values.team.trim()
        ? { value: values }
        : { issues: [{ path: ['team'], message: 'Enter the team’s name.' }] };
    },
  },
};

export default function ButtonOutside() {
  const form = useForm(schema, {
    defaults: { team: 'Night support' },
    onSubmit: async (values) => {
      // An app sends the values to its server here.
      toast.success('Team saved', { description: values.team });
    },
  });
  const pending = useFormStore(form, (state) => state.pending);

  return (
    <section className="flex w-96 flex-col gap-4">
      <header className="flex items-center justify-between gap-4">
        <h3 className="text-lg font-semibold text-neutral">Team settings</h3>
        {/* Outside the form element, the button still submits it: form.submit names the form. */}
        <Button {...form.submit} disabled={pending}>
          Save
        </Button>
      </header>
      <Form {...form.props}>
        <TextField field={form.field('team')} label="Team name" required />
      </Form>
    </section>
  );
}
