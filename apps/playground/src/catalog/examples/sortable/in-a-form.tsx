'use client';

import { Button } from '@jobber-space/components/button';
import { FieldErrors } from '@jobber-space/components/field';
import { FieldLegend, FieldSet } from '@jobber-space/components/fieldset';
import { Form } from '@jobber-space/components/form';
import { SortableHandle, SortableItem, SortableList } from '@jobber-space/components/sortable';
import { toast } from '@jobber-space/components/toast';
import { FormField } from '@jobber-space/form/form-field';
import { useForm } from '@jobber-space/form/use-form';

interface Values {
  steps: string[];
}

const titles: Record<string, string> = {
  greet: 'Greeting the caller',
  script: 'The order-taking script',
  crm: 'Filling in the CRM card',
  close: 'Closing the call',
};

const titleOf = (key: string) => titles[key] ?? key;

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
      const { steps } = value as Values;

      return steps[0] === 'greet'
        ? { value: value as Values }
        : { issues: [{ path: ['steps'], message: 'The course starts with the greeting.' }] };
    },
  },
};

export default function InAForm() {
  const form = useForm(schema, {
    defaults: { steps: ['script', 'greet', 'crm', 'close'] },
    // An invented save: the order goes to the server as the list of the steps' keys.
    onSubmit: async () => ({ ok: true }) as const,
    onSuccess: () => {
      toast.success('The course’s order is saved');
    },
  });

  return (
    <Form {...form.props} className="w-96 max-w-full">
      <FormField field={form.field('steps')}>
        {({ value, errors, onValueChange }) => (
          <>
            <FieldSet>
              <FieldLegend>The course’s steps, in order</FieldLegend>
              <SortableList
                value={value}
                onValueChange={onValueChange}
                label={titleOf}
                render={<ol />}
                className="flex flex-col gap-1"
              >
                {(keys) =>
                  keys.map((key) => (
                    <SortableItem
                      key={key}
                      value={key}
                      render={<li />}
                      className="flex items-center gap-2 rounded-md bg-neutral-subtle px-2 py-1.5 text-md text-neutral"
                    >
                      <SortableHandle value={key} aria-label={`Move: ${titleOf(key)}`} />
                      {titleOf(key)}
                    </SortableItem>
                  ))
                }
              </SortableList>
            </FieldSet>
            <FieldErrors errors={errors} />
          </>
        )}
      </FormField>
      <Button {...form.submit} className="self-start">
        Save order
      </Button>
    </Form>
  );
}
