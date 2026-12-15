'use client';

import { Button } from '@jobber-space/components/button';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { DateField } from '@jobber-space/form/fields/date-field';
import { subField, useForm, useFormStore } from '@jobber-space/form/use-form';
import type { FieldRef } from '@jobber-space/form/use-form';

/** Days as `'2026-11-01'`, `null` until chosen. */
interface Period {
  from: string | null;
  to: string | null;
}

interface Values {
  campaign: Period;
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
      const { from, to } = (value as Values).campaign;

      const issues = [
        from === null && { path: ['campaign', 'from'], message: 'Choose the first day.' },
        from !== null &&
          to !== null &&
          to < from && { path: ['campaign', 'to'], message: 'The last day comes after the first.' },
      ].filter((issue) => issue !== false);

      return issues.length > 0 ? { issues } : { value: value as Values };
    },
  },
};

/* A group of fields under one path, written once and given that path's field by any form. */
function PeriodFields({ field }: { field: FieldRef<Period> }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <DateField field={subField(field, 'from')} label="First day" required />
      <DateField field={subField(field, 'to')} label="Last day" />
    </div>
  );
}

export default function FieldGroup() {
  const form = useForm(schema, {
    defaults: { campaign: { from: null, to: null } },
    onSubmit: async (values) => {
      // An app sends the values to its server here.
      toast.success('Campaign planned', {
        description: `${values.campaign.from} to ${values.campaign.to ?? 'no end'}`,
      });
    },
  });
  const pending = useFormStore(form, (state) => state.pending);

  return (
    <Form {...form.props} className="w-96">
      <PeriodFields field={form.field('campaign')} />
      <Button {...form.submit} disabled={pending} className="self-start">
        Plan the campaign
      </Button>
    </Form>
  );
}
