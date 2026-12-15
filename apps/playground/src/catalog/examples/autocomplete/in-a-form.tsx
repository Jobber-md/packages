'use client';

import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
} from '@jobber-space/components/autocomplete';
import { Button } from '@jobber-space/components/button';
import { Field, FieldErrors, FieldLabel } from '@jobber-space/components/field';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { useForm } from '@jobber-space/form/use-form';

interface Values {
  jobTitle: string;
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
      const { jobTitle } = value as Values;

      return jobTitle.trim()
        ? { value: value as Values }
        : { issues: [{ path: ['jobTitle'], message: 'Enter a job title.' }] };
    },
  },
};

const titles = [
  'Account manager',
  'Customer support agent',
  'Office manager',
  'Sales representative',
  'Team lead',
];

export default function InAForm() {
  const form = useForm(schema, {
    defaults: { jobTitle: '' },
    // An app sends the values to its server here; the example shows them instead.
    onSubmit: async (values) => {
      toast.success('Profile saved', { description: `Job title: ${values.jobTitle}` });
    },
  });

  return (
    <Form {...form.props} className="w-80">
      {/* The form has no field of its own for an autocomplete: its value is text, bound here. */}
      <form.Field name="jobTitle">
        {(field) => (
          <Field name={field.name} invalid={field.errors.length > 0}>
            <FieldLabel>Job title</FieldLabel>
            <Autocomplete items={titles} value={field.value} onValueChange={field.onValueChange}>
              <AutocompleteInput placeholder="Type a job title" onBlur={field.onBlur} />
              <AutocompleteContent>
                <AutocompleteList>
                  {titles.map((title) => (
                    <AutocompleteItem key={title} value={title}>
                      {title}
                    </AutocompleteItem>
                  ))}
                </AutocompleteList>
              </AutocompleteContent>
            </Autocomplete>
            <FieldErrors errors={field.errors} />
          </Field>
        )}
      </form.Field>
      <Button {...form.submit} className="self-start">
        Save profile
      </Button>
    </Form>
  );
}
