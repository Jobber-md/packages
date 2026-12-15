'use client';

import { Button } from '@jobber-space/components/button';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { NumberField } from '@jobber-space/form/fields/number-field';
import { SwitchField } from '@jobber-space/form/fields/switch-field';
import { TextareaField } from '@jobber-space/form/fields/textarea-field';
import { useForm, useFormStore } from '@jobber-space/form/use-form';

/** A campaign as its API takes it: what isn't set is `null` or left out, never `''` or 0. */
interface Values {
  notes: string | null;
  dailyLimit: number | null;
  notify?: boolean;
}

/*
 * A Standard Schema written by hand, so the example needs no schema library; an app gives its
 * zod, valibot or arktype schema in its place. Every value here is optional: nothing to refuse.
 */
const schema = {
  '~standard': {
    version: 1 as const,
    vendor: 'example',
    types: undefined as { input: Values; output: Values } | undefined,
    validate: (value: unknown) => ({ value: value as Values }),
  },
};

export default function OptionalValues() {
  const form = useForm(schema, {
    defaults: { notes: null, dailyLimit: null },
    onSubmit: async (values) => {
      // An app sends the values to its server here, as they are.
      toast.success('Campaign saved', { description: JSON.stringify(values) });
    },
  });
  const pending = useFormStore(form, (state) => state.pending);

  return (
    <Form {...form.props} className="w-80">
      <TextareaField
        field={form.field('notes')}
        label="Notes"
        placeholder="What the callers should know"
        empty={null}
      />
      <NumberField
        field={form.field('dailyLimit')}
        label="Calls a day"
        placeholder="No limit"
        min={1}
      />
      <SwitchField
        field={form.field('notify')}
        label="Notify the team"
        description="An email to every caller when it starts."
      />
      <Button {...form.submit} disabled={pending} className="self-start">
        Save campaign
      </Button>
    </Form>
  );
}
