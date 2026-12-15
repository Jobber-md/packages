import type { StandardSchemaV1 } from '@standard-schema/spec';

import { CheckboxField } from '@jobber-space/form/fields/checkbox-field';
import { NumberField } from '@jobber-space/form/fields/number-field';
import { SelectField } from '@jobber-space/form/fields/select-field';
import { SwitchField } from '@jobber-space/form/fields/switch-field';
import { TextField } from '@jobber-space/form/fields/text-field';
import { TextareaField } from '@jobber-space/form/fields/textarea-field';
import { useForm } from '@jobber-space/form/use-form';

// What the fields take of a form's paths. A type check alone: the fields read any value of
// their path, and write only what the path's value takes.

interface Values {
  name: string;
  nickname: string | null;
  bio: string | undefined;
  note: string | null | undefined;
  role: 'admin' | 'member';
  label: 'a' | 'b' | null;
  count: number;
  limit: number | null;
  points: number | undefined;
  score: number | null | undefined;
  level: 1 | 2;
  consent: boolean;
  notify: boolean | undefined;
  strict: true;
  weekday: 1 | 2 | 3 | null;
  shift: number | undefined;
  paid: boolean | null;
  days: (1 | 2 | 3)[];
  tags: readonly string[] | undefined;
}

declare const schema: StandardSchemaV1<Values>;

export function TextFields() {
  const form = useForm(schema, { defaults: {} as Values, onSubmit: async () => undefined });

  return (
    <>
      <TextField field={form.field('name')} label="Name" />
      <TextField field={form.field('name')} label="Name" empty="" />
      {/* @ts-expect-error A path of `string` has no none: an empty input stores `''`. */}
      <TextField field={form.field('name')} label="Name" empty={null} />
      <TextField field={form.field('nickname')} label="Nickname" empty={null} />
      {/* @ts-expect-error `string | null` takes no `undefined`. */}
      <TextField field={form.field('nickname')} label="Nickname" empty={undefined} />
      <TextField field={form.field('bio')} label="Bio" empty={undefined} />
      {/* @ts-expect-error `string | undefined` takes no `null`. */}
      <TextField field={form.field('bio')} label="Bio" empty={null} />
      <TextField field={form.field('note')} label="Note" empty={null} />
      <TextField field={form.field('note')} label="Note" empty={undefined} />
      {/* @ts-expect-error A text field writes any text, not only a select's values. */}
      <TextField field={form.field('role')} label="Role" />
      {/* @ts-expect-error The same with a none: still a select's values. */}
      <TextField field={form.field('label')} label="Label" empty={null} />
      {/* @ts-expect-error A number isn't a text. */}
      <TextField field={form.field('count')} label="Count" />

      <TextareaField field={form.field('note')} label="Note" empty={null} />
      <TextareaField field={form.field('name')} label="Name" />
      {/* @ts-expect-error A path of `string` has no none. */}
      <TextareaField field={form.field('name')} label="Name" empty={undefined} />
      {/* @ts-expect-error A select's values aren't any text. */}
      <TextareaField field={form.field('role')} label="Role" />
    </>
  );
}

export function NumberFields() {
  const form = useForm(schema, { defaults: {} as Values, onSubmit: async () => undefined });

  return (
    <>
      <NumberField field={form.field('limit')} label="Limit" />
      <NumberField field={form.field('limit')} label="Limit" empty={null} />
      <NumberField field={form.field('score')} label="Score" />
      <NumberField field={form.field('score')} label="Score" empty={undefined} />
      <NumberField field={form.field('points')} label="Points" empty={undefined} />
      {/* @ts-expect-error `number | undefined` takes no `null`, the default: `undefined` is said. */}
      <NumberField field={form.field('points')} label="Points" />
      {/* @ts-expect-error `number | undefined` takes no `null`. */}
      <NumberField field={form.field('points')} label="Points" empty={null} />
      <NumberField field={form.field('count')} label="Count" empty="keep" />
      <NumberField
        field={form.field('count')}
        label="Count"
        empty="keep"
        requiredText="Count them."
      />
      {/* @ts-expect-error A path that takes `null` is never erased into an error. */}
      <NumberField field={form.field('limit')} label="Limit" requiredText="Enter a limit." />
      {/* @ts-expect-error A path of `number` alone has no none: it keeps its number. */}
      <NumberField field={form.field('count')} label="Count" />
      {/* @ts-expect-error A path of `number` alone takes no `null`. */}
      <NumberField field={form.field('count')} label="Count" empty={null} />
      {/* @ts-expect-error A number field writes any number, not only these. */}
      <NumberField field={form.field('level')} label="Level" empty="keep" />
      {/* @ts-expect-error A text isn't a number. */}
      <NumberField field={form.field('name')} label="Name" empty="keep" />
    </>
  );
}

export function BooleanFields() {
  const form = useForm(schema, { defaults: {} as Values, onSubmit: async () => undefined });

  return (
    <>
      <CheckboxField field={form.field('consent')} label="Consent" />
      <CheckboxField field={form.field('notify')} label="Notify" />
      {/* @ts-expect-error A box unticked writes `false`, which `true` alone doesn't take. */}
      <CheckboxField field={form.field('strict')} label="Strict" />
      {/* @ts-expect-error A text isn't a yes or no. */}
      <CheckboxField field={form.field('name')} label="Name" />

      <SwitchField field={form.field('consent')} label="Consent" />
      <SwitchField field={form.field('notify')} label="Notify" />
      {/* @ts-expect-error A switch turned off writes `false`. */}
      <SwitchField field={form.field('strict')} label="Strict" />
    </>
  );
}

const roles = [
  { value: 'admin', label: 'Admin' },
  { value: 'member', label: 'Member' },
] as const;

const weekdays = [
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
] as const;

const owner = [{ value: 'owner', label: 'Owner' }];
const thursday = [{ value: 4, label: 'Thursday' }];
const textDay = [{ value: '1', label: 'Monday' }];
const hours = [{ value: 8, label: '8 hours' }];
const tags = [{ value: 'vip', label: 'VIP' }];

declare const loading: typeof weekdays | undefined;

const detailed = [
  { value: 'admin', label: 'Admin', description: 'Can manage billing' },
  { value: 'member', label: 'Member', disabled: true },
] as const;

const answers = [
  { value: true, label: 'Paid' },
  { value: false, label: 'Unpaid' },
];

export function SelectFields() {
  const form = useForm(schema, { defaults: {} as Values, onSubmit: async () => undefined });

  return (
    <>
      <SelectField field={form.field('role')} label="Role" options={roles} />
      <SelectField field={form.field('label')} label="Label" options={[]} emptyLabel="None" />
      {/* @ts-expect-error The empty choice writes `null`, which `'admin' | 'member'` doesn't take. */}
      <SelectField field={form.field('role')} label="Role" options={roles} emptyLabel="None" />
      {/* @ts-expect-error Nor does `number | undefined`: unset isn't `null`. */}
      <SelectField field={form.field('shift')} label="Shift" options={[]} emptyLabel="None" />
      {/* @ts-expect-error An option the path doesn't take. */}
      <SelectField field={form.field('role')} label="Role" options={owner} />

      <SelectField field={form.field('weekday')} label="Day" options={weekdays} emptyLabel="Any" />
      <SelectField field={form.field('shift')} label="Shift" options={hours} />
      {/* @ts-expect-error A text isn't one of the numbers. */}
      <SelectField field={form.field('weekday')} label="Day" options={textDay} />
      <SelectField field={form.field('paid')} label="Paid" options={answers} emptyLabel="Either" />

      <SelectField multiple field={form.field('days')} label="Days" options={weekdays} />
      <SelectField multiple field={form.field('tags')} label="Tags" options={tags} />
      {/* @ts-expect-error A list's options are its items: no `4` among the days. */}
      <SelectField multiple field={form.field('days')} label="Days" options={thursday} />
      {/* @ts-expect-error A path of one value can't take `multiple`. */}
      <SelectField multiple field={form.field('weekday')} label="Day" options={weekdays} />
      {/* @ts-expect-error A list can't do without it. */}
      <SelectField field={form.field('days')} label="Days" options={weekdays} />
      {/* @ts-expect-error A list has no empty choice: none chosen is the empty list. */}
      <SelectField multiple field={form.field('days')} label="Days" options={[]} emptyLabel="-" />
      {/* @ts-expect-error A number isn't a text. */}
      <SelectField field={form.field('nickname')} label="Nickname" options={hours} />

      <SelectField field={form.field('weekday')} label="Day" options={undefined} />
      <SelectField multiple field={form.field('days')} label="Days" options={loading} disabled />
      <SelectField field={form.field('role')} label="Role" options={roles} placeholder="Choose" />
      <SelectField field={form.field('role')} label="Role" options={detailed} />
      {/* @ts-expect-error Options that load are said: `undefined`, never left out. */}
      <SelectField field={form.field('role')} label="Role" />
    </>
  );
}
