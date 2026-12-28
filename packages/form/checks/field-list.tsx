import type { StandardSchemaV1 } from '@standard-schema/spec';

import { NumberField } from '@jobber-space/form/fields/number-field';
import { TextField } from '@jobber-space/form/fields/text-field';
import { subField, useFieldList, useForm } from '@jobber-space/form/use-form';
import type { FieldRef } from '@jobber-space/form/use-form';

// The rows of a list, typed by the list's path. A type check alone.

interface Guest {
  name: string;
  seats: number | null;
}

interface Values {
  title: string;
  guests: Guest[];
  // Plain values, which `form.field` gives no path into.
  phones: string[];
  // As an API leaves it out.
  extras?: Guest[] | null;
}

declare const schema: StandardSchemaV1<Values>;

/** A list's part of an app's own, given the list's field by any form. */
function Guests({ field }: { field: FieldRef<Guest[]> }) {
  const guests = useFieldList(field);

  return guests.rows.map((row) => <GuestFields key={row.key} field={row.field} />);
}

function GuestFields({ field }: { field: FieldRef<Guest> }) {
  return (
    <>
      <TextField field={subField(field, 'name')} label="Name" />
      <NumberField field={subField(field, 'seats')} label="Seats" />
      {/* @ts-expect-error a number isn't a text field's */}
      <TextField field={subField(field, 'seats')} label="Seats" />
    </>
  );
}

export function Lists() {
  const form = useForm(schema, { defaults: {} as Values, onSubmit: async () => undefined });
  const guests = useFieldList(form.field('guests'));
  const phones = useFieldList(form.field('phones'));
  const extras = useFieldList(form.field('extras'));

  // @ts-expect-error a path that holds no list
  useFieldList(form.field('title'));

  guests.append({ name: '', seats: null });
  guests.insert(0, { name: '', seats: 1 });
  extras.append({ name: '', seats: null });
  phones.append('');
  // @ts-expect-error a guest with no seats
  guests.append({ name: '' });
  // @ts-expect-error a phone is a text
  phones.append(37_360_000_001);
  // @ts-expect-error a row is known by its key, not by its place
  guests.remove(0);

  return (
    <>
      <Guests field={form.field('guests')} />
      {phones.rows.map((row) => (
        <TextField key={row.key} field={row.field} label="Phone" />
      ))}
      {extras.rows.map((row) => (
        <GuestFields key={row.key} field={row.field} />
      ))}
    </>
  );
}
