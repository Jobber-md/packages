'use client';

import { Button } from '@jobber-space/components/button';
import { FieldErrors } from '@jobber-space/components/field';
import { FieldLegend, FieldSet } from '@jobber-space/components/fieldset';
import { Form } from '@jobber-space/components/form';
import { Radio } from '@jobber-space/components/radio';
import { RadioGroup } from '@jobber-space/components/radio-group';
import { toast } from '@jobber-space/components/toast';
import { FormField } from '@jobber-space/form/form-field';
import { useForm } from '@jobber-space/form/use-form';

interface Values {
  contact: string;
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
      const { contact } = value as Values;

      return contact
        ? { value: value as Values }
        : { issues: [{ path: ['contact'], message: 'Choose how we should reach you.' }] };
    },
  },
};

const contacts = [
  { value: 'phone', label: 'By phone' },
  { value: 'email', label: 'By email' },
  { value: 'none', label: 'Not at all' },
];

export default function InAForm() {
  const form = useForm(schema, {
    defaults: { contact: '' },
    // An app sends the values to its server here; the example shows them instead.
    onSubmit: async (values) => {
      toast.success('Preference saved', { description: `Contact: ${values.contact}` });
    },
  });

  return (
    <Form {...form.props} className="w-80">
      {/* The form has no field of its own for a radio group: its value is bound here. */}
      <FormField field={form.field('contact')}>
        {({ value, errors, onValueChange }) => (
          <>
            <FieldSet>
              <FieldLegend>How should we reach you about your order?</FieldLegend>
              {/* Nothing checked is an empty string to the form, so the schema can ask for one. */}
              <RadioGroup value={value || null} onValueChange={(next) => onValueChange(next ?? '')}>
                {contacts.map((contact) => (
                  <label
                    key={contact.value}
                    className="flex items-center gap-2 text-md text-neutral"
                  >
                    <Radio value={contact.value} />
                    {contact.label}
                  </label>
                ))}
              </RadioGroup>
            </FieldSet>
            <FieldErrors errors={errors} />
          </>
        )}
      </FormField>
      <Button {...form.submit} className="self-start">
        Save
      </Button>
    </Form>
  );
}
