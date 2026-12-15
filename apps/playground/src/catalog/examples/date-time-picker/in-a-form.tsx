'use client';

import { Button } from '@jobber-space/components/button';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { DateTimeField } from '@jobber-space/form/fields/date-time-field';
import { useForm } from '@jobber-space/form/use-form';

interface Values {
  publishAt: string | null;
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
      const { publishAt } = value as Values;

      return publishAt === null
        ? { issues: [{ path: ['publishAt'], message: 'Choose when the post goes out.' }] }
        : { value: value as Values };
    },
  },
};

export default function InAForm() {
  const form = useForm(schema, {
    defaults: { publishAt: null },
    // An app reads the wall time in its company's zone and sends the instant; this one shows it.
    onSubmit: async ({ publishAt }) => {
      toast.success('Post scheduled', { description: `Goes out at ${publishAt}` });
    },
  });

  return (
    <Form {...form.props} className="w-80">
      <DateTimeField
        field={form.field('publishAt')}
        label="Publish at"
        defaultTime="10:00"
        required
      />
      <Button {...form.submit} className="self-start">
        Schedule post
      </Button>
    </Form>
  );
}
