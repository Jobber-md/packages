'use client';

import { Button } from '@jobber-space/components/button';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { DateField } from '@jobber-space/form/fields/date-field';
import { TextField } from '@jobber-space/form/fields/text-field';
import { useForm } from '@jobber-space/form/use-form';

interface Values {
  title: string;
  startsOn: string | null;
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
      const { title, startsOn } = value as Values;

      const issues = [
        !title.trim() && { path: ['title'], message: 'Name the course.' },
        startsOn === null && { path: ['startsOn'], message: 'Choose the day it starts.' },
      ].filter((issue) => issue !== false);

      return issues.length > 0 ? { issues } : { value: value as Values };
    },
  },
};

export default function InAForm() {
  const form = useForm(schema, {
    defaults: { title: 'Handling refunds', startsOn: null },
    // An app sends the values to its server here; this one shows them.
    onSubmit: async ({ title, startsOn }) => {
      toast.success('Course scheduled', { description: `${title}, from ${startsOn}` });
    },
  });

  return (
    <Form {...form.props} className="w-80">
      <TextField field={form.field('title')} label="Course" required />
      <DateField field={form.field('startsOn')} label="Starts on" required />
      <Button {...form.submit} className="self-start">
        Schedule
      </Button>
    </Form>
  );
}
