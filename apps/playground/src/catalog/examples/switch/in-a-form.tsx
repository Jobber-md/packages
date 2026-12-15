'use client';

import { Button } from '@jobber-space/components/button';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { SwitchField } from '@jobber-space/form/fields/switch-field';
import { TextField } from '@jobber-space/form/fields/text-field';
import { useForm } from '@jobber-space/form/use-form';

interface Values {
  autoReply: boolean;
  message: string;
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
      const { autoReply, message } = value as Values;

      return autoReply && !message.trim()
        ? { issues: [{ path: ['message'], message: 'Write the reply people get.' }] }
        : { value: value as Values };
    },
  },
};

export default function InAForm() {
  const form = useForm(schema, {
    defaults: { autoReply: true, message: '' },
    // An app sends the values to its server here; the example shows them instead.
    onSubmit: async (values) => {
      toast.success('Away settings saved', { description: JSON.stringify(values) });
    },
  });

  return (
    <Form {...form.props} className="w-80">
      <SwitchField
        field={form.field('autoReply')}
        label="Reply while I'm away"
        description="Everyone who writes gets the message below."
      />
      <TextField field={form.field('message')} label="Message" />
      <Button {...form.submit} className="self-start">
        Save
      </Button>
    </Form>
  );
}
