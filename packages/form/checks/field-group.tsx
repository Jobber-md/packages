import type { StandardSchemaV1 } from '@standard-schema/spec';

import { TextField } from '@jobber-space/form/fields/text-field';
import { subField, subFields, useForm } from '@jobber-space/form/use-form';
import type { FieldRef, FieldRefs } from '@jobber-space/form/use-form';

// A group of fields that stands under different paths in different forms (#104). A type check
// alone: what `subFields` and a written-out map of refs give a group, and what they refuse.

interface Hours {
  days: (1 | 2 | 3)[];
  from: string;
  to: string;
}

interface Values {
  // The group's keys and one more it doesn't edit.
  window: Hours & { timeZone: string };
  // The same keys, apart.
  openDays: (1 | 2 | 3)[];
  opens: { at: string };
  closes: { at: string };
  // A key of the group with a narrower value.
  narrow: { days: 1[]; from: string; to: string };
  // A key of the group missing.
  partial: { days: (1 | 2 | 3)[]; from: string };
}

declare const schema: StandardSchemaV1<Values>;

function HoursFields({ fields }: { fields: FieldRefs<Hours> }) {
  return (
    <>
      <TextField field={fields.from} label="Opens" />
      <TextField field={fields.to} label="Closes" />
    </>
  );
}

// The old way still stands: a group typed by its whole path's value.
function WholeHoursFields({ field }: { field: FieldRef<Hours> }) {
  return <TextField field={subField(field, 'from')} label="Opens" />;
}

export function Groups() {
  const form = useForm(schema, { defaults: {} as Values, onSubmit: async () => undefined });

  return (
    <>
      {/* Over a path that holds more than the group edits. */}
      <HoursFields fields={subFields(form.field('window'), ['days', 'from', 'to'])} />
      {/* Keys under different paths, written out. */}
      <HoursFields
        fields={{
          days: form.field('openDays'),
          from: form.field('opens.at'),
          to: form.field('closes.at'),
        }}
      />
      {/* A key whose value is narrower than the group's: the group could write 2 into it. */}
      {/* @ts-expect-error days is 1[] here, (1 | 2 | 3)[] in the group */}
      <HoursFields fields={subFields(form.field('narrow'), ['days', 'from', 'to'])} />
      {/* A key the group needs, missing. */}
      {/* @ts-expect-error no `to` */}
      <HoursFields fields={subFields(form.field('partial'), ['days', 'from'])} />
      {/* @ts-expect-error a key the path doesn't have */}
      <HoursFields fields={subFields(form.field('partial'), ['days', 'from', 'to'])} />
      {/* @ts-expect-error a ref of the whole path still has to be the group's exact value */}
      <WholeHoursFields field={form.field('window')} />
    </>
  );
}
