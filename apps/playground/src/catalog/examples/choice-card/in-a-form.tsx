'use client';

import { RepeatIcon, ShuffleIcon } from 'lucide-react';

import { Button } from '@jobber-space/components/button';
import {
  ChoiceCard,
  ChoiceCardContent,
  ChoiceCardDescription,
  ChoiceCardTitle,
} from '@jobber-space/components/choice-card';
import { Field, FieldErrors } from '@jobber-space/components/field';
import { FieldLegend, FieldSet } from '@jobber-space/components/fieldset';
import { Form } from '@jobber-space/components/form';
import { Radio } from '@jobber-space/components/radio';
import { RadioGroup } from '@jobber-space/components/radio-group';
import { toast } from '@jobber-space/components/toast';
import { useForm } from '@jobber-space/form/use-form';

interface Values {
  order: string;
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
      const { order } = value as Values;

      return order
        ? { value: value as Values }
        : { issues: [{ path: ['order'], message: 'Choose how the steps open.' }] };
    },
  },
};

const orders = [
  {
    value: 'sequence',
    title: 'In order',
    hint: 'Each step opens once the one before is done.',
    icon: RepeatIcon,
  },
  {
    value: 'free',
    title: 'Any order',
    hint: 'Every step is open from the start.',
    icon: ShuffleIcon,
  },
];

export default function InAForm() {
  const form = useForm(schema, {
    defaults: { order: '' },
    // An app sends the values to its server here; the example shows them instead.
    onSubmit: async (values) => {
      toast.success('Course saved', { description: `Steps open: ${values.order}` });
    },
  });

  return (
    <Form {...form.props} className="w-80">
      {/* The cards are a radio group to the form: its value is bound here. */}
      <form.Field name="order">
        {(field) => (
          <Field name={field.name} invalid={field.errors.length > 0}>
            <FieldSet>
              <FieldLegend>How the steps open</FieldLegend>
              <RadioGroup
                value={field.value || null}
                onValueChange={(next) => field.onValueChange(next ?? '')}
              >
                {orders.map((order) => (
                  <ChoiceCard key={order.value}>
                    <Radio value={order.value} />
                    <ChoiceCardContent>
                      <ChoiceCardTitle>
                        <order.icon aria-hidden />
                        {order.title}
                      </ChoiceCardTitle>
                      <ChoiceCardDescription>{order.hint}</ChoiceCardDescription>
                    </ChoiceCardContent>
                  </ChoiceCard>
                ))}
              </RadioGroup>
            </FieldSet>
            <FieldErrors errors={field.errors} />
          </Field>
        )}
      </form.Field>
      <Button {...form.submit} className="self-start">
        Save course
      </Button>
    </Form>
  );
}
