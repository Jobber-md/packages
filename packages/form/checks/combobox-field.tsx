import type { StandardSchemaV1 } from '@standard-schema/spec';

import { ComboboxField } from '@jobber-space/form/fields/combobox-field';
import { useForm } from '@jobber-space/form/use-form';

// What a combobox takes of a form's paths. A type check alone.

interface Values {
  skill: 'greeting' | 'closing' | null;
  role: 'admin' | 'member';
  year: number | null;
  code: 373 | 40 | null | undefined;
  nickname: string | null;
  skills: ('greeting' | 'closing')[];
  years: number[];
  tags: readonly string[] | undefined;
}

declare const schema: StandardSchemaV1<Values>;

const skills = [
  { value: 'greeting', label: 'Greeting', description: 'The first words' },
  { value: 'closing', label: 'Closing the call', keywords: ['end'], disabled: true },
] as const;

const years = [
  { value: 2025, label: '2025' },
  { value: 2026, label: '2026' },
];

const codes = [
  { value: 373, label: 'Moldova' },
  { value: 40, label: 'Romania' },
] as const;

const words = [{ value: 'vip', label: 'VIP' }];

declare const loaded: typeof years | undefined;

export function ComboboxFields() {
  const form = useForm(schema, { defaults: {} as Values, onSubmit: async () => undefined });

  return (
    <>
      <ComboboxField field={form.field('skill')} label="Skill" options={skills} />
      <ComboboxField field={form.field('year')} label="Year" options={years} filter="startsWith" />
      <ComboboxField field={form.field('code')} label="Code" options={codes} />
      <ComboboxField field={form.field('year')} label="Year" options={loaded} loading />
      <ComboboxField
        field={form.field('code')}
        label="Code"
        options={codes}
        filter={(option, query) => String(option.value).startsWith(query)}
      />
      <ComboboxField
        field={form.field('year')}
        label="Year"
        options={years}
        filter={false}
        onQueryChange={(query) => query.trim()}
      />
      {/* @ts-expect-error Clearing writes `null`, which `'admin' | 'member'` doesn't take. */}
      <ComboboxField field={form.field('role')} label="Role" options={[]} />
      {/* @ts-expect-error A text isn't one of the codes. */}
      <ComboboxField field={form.field('code')} label="Code" options={words} />
      {/* @ts-expect-error An option the path doesn't take. */}
      <ComboboxField field={form.field('skill')} label="Skill" options={words} />
      {/* @ts-expect-error A number isn't a text. */}
      <ComboboxField field={form.field('nickname')} label="Nickname" options={years} />
      {/* @ts-expect-error A filter reads the options, here codes, not texts. */}
      <ComboboxField field={form.field('code')} label="Code" options={codes} filter={wordsOnly} />
      {/* @ts-expect-error Options that load are said: `undefined`, never left out. */}
      <ComboboxField field={form.field('year')} label="Year" />

      <ComboboxField multiple field={form.field('skills')} label="Skills" options={skills} />
      <ComboboxField multiple field={form.field('years')} label="Years" options={years} />
      <ComboboxField multiple field={form.field('tags')} label="Tags" options={words} />
      {/* @ts-expect-error A path of one value can't take `multiple`. */}
      <ComboboxField multiple field={form.field('year')} label="Year" options={years} />
      {/* @ts-expect-error A list can't do without it. */}
      <ComboboxField field={form.field('years')} label="Years" options={years} />
      {/* @ts-expect-error A list's chips have no list button to name. */}
      <ComboboxField multiple field={form.field('years')} label="Y" options={years} showLabel="-" />
    </>
  );
}

function wordsOnly(option: { value: string }) {
  return option.value.length > 0;
}
