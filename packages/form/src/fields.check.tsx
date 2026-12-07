import type { StandardSchemaV1 } from '@standard-schema/spec';

import { CheckboxField } from './fields/checkbox-field.js';
import { NumberField } from './fields/number-field.js';
import { SwitchField } from './fields/switch-field.js';
import { TextField } from './fields/text-field.js';
import { TextareaField } from './fields/textarea-field.js';
import { useForm } from './use-form.js';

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
