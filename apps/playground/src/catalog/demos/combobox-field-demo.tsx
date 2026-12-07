'use client';

import { useRef, useState } from 'react';

import { Form } from '@jobber-space/components/form';
import { ComboboxField } from '@jobber-space/form/fields/combobox-field';
import type { ComboboxFieldOption } from '@jobber-space/form/fields/combobox-field';
import { useForm, useFormStore } from '@jobber-space/form/use-form';

export type ComboboxFieldKind = 'id' | 'number';

export type ComboboxFieldFilterMode = 'contains' | 'startsWith' | 'function' | 'server';

interface Values {
  skill: string | null;
  code: number | null;
  skills: string[];
  codes: number[];
}

/* A Standard Schema written by hand that takes any values: the page shows the field, not rules. */
const schema = {
  '~standard': {
    version: 1 as const,
    vendor: 'playground',
    types: undefined as { input: Values; output: Values } | undefined,
    validate: (value: unknown) => ({ value: value as Values }),
  },
};

const skills: ComboboxFieldOption[] = [
  { value: 'greeting', label: 'Greeting', description: 'The first words of a call' },
  { value: 'listening', label: 'Active listening', description: 'Says back what was heard' },
  { value: 'objections', label: 'Handling objections', keywords: ['no'] },
  {
    value: 'closing',
    label: 'Closing the call',
    description: 'Not taught this month',
    disabled: true,
  },
];

/* Calling codes as numbers, as a phone book keeps them. */
const codes: ComboboxFieldOption<number>[] = [
  { value: 373, label: 'Moldova', keywords: ['MD'], description: '+373' },
  { value: 40, label: 'Romania', keywords: ['RO'], description: '+40' },
  { value: 380, label: 'Ukraine', keywords: ['UA'], description: '+380' },
  { value: 359, label: 'Bulgaria', keywords: ['BG'], description: '+359' },
  { value: 30, label: 'Greece', keywords: ['GR'], description: '+30', disabled: true },
];

const defaults: Values = { skill: 'greeting', code: 373, skills: ['listening'], codes: [40] };

/* Without descriptions and the disabled option, as a plain list. */
const plain = <V extends string | number>(list: ComboboxFieldOption<V>[]) =>
  list.map(({ value, label, keywords }) => ({ value, label, ...(keywords && { keywords }) }));

/* A label or a keyword that holds every word typed, in any order: "call clos" finds "Closing the call". */
function everyWord<V extends string | number>(option: ComboboxFieldOption<V>, query: string) {
  const text = [option.label, ...(option.keywords ?? [])].join(' ').toLowerCase();

  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word));
}

/*
 * A search as a server would answer it, half a second after the typing: the options are its
 * results, and the chosen ones stay among them so the field shows them by their labels.
 */
function useServerSearch<V extends string | number>(
  list: ComboboxFieldOption<V>[],
  chosen: readonly V[],
) {
  const [answered, setAnswered] = useState('');
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  function setQuery(query: string) {
    clearTimeout(timer.current);
    setLoading(true);

    timer.current = setTimeout(() => {
      setAnswered(query);
      setLoading(false);
    }, 500);
  }

  const results = list.filter(
    (option) => chosen.includes(option.value) || everyWord(option, answered),
  );

  return { results, loading, setQuery };
}

interface ComboboxFieldDemoProps {
  kind: ComboboxFieldKind;
  multiple: boolean;
  filter: ComboboxFieldFilterMode;
  /** Whether the options haven't come yet: the field shows a skeleton. */
  loading: boolean;
  /** Options with a description, and one that can't be chosen. */
  details: boolean;
}

/** A ComboboxField over ids or numbers, one value or a list, with what the form keeps beside it. */
export function ComboboxFieldDemo({
  kind,
  multiple,
  filter,
  loading,
  details,
}: ComboboxFieldDemoProps) {
  const form = useForm(schema, { defaults, onSubmit: async () => ({ ok: true }) });
  const kept = useFormStore(form, (state) => state.values);
  const server = filter === 'server';

  const skillList = details ? skills : plain(skills);
  const codeList = details ? codes : plain(codes);

  const chosenSkills = multiple ? kept.skills : kept.skill === null ? [] : [kept.skill];
  const chosenCodes = multiple ? kept.codes : kept.code === null ? [] : [kept.code];
  const skillSearch = useServerSearch(skillList, chosenSkills);
  const codeSearch = useServerSearch(codeList, chosenCodes);
  const search = kind === 'id' ? skillSearch : codeSearch;

  const searchProps = server
    ? { filter: false as const, loading: search.loading, onQueryChange: search.setQuery }
    : filter === 'function'
      ? { filter: everyWord }
      : { filter };

  const skillOptions = loading ? undefined : server ? skillSearch.results : skillList;
  const codeOptions = loading ? undefined : server ? codeSearch.results : codeList;

  const field =
    kind === 'id' ? (
      multiple ? (
        <ComboboxField
          multiple
          field={form.field('skills')}
          label="Skills"
          options={skillOptions}
          placeholder="Add a skill"
          {...searchProps}
        />
      ) : (
        <ComboboxField
          field={form.field('skill')}
          label="Skill"
          options={skillOptions}
          placeholder="Search skills"
          {...searchProps}
        />
      )
    ) : multiple ? (
      <ComboboxField
        multiple
        field={form.field('codes')}
        label="Calling codes"
        options={codeOptions}
        placeholder="Add a country"
        {...searchProps}
      />
    ) : (
      <ComboboxField
        field={form.field('code')}
        label="Calling code"
        options={codeOptions}
        placeholder="Search countries"
        {...searchProps}
      />
    );

  const path = multiple
    ? { id: 'skills', number: 'codes' }[kind]
    : { id: 'skill', number: 'code' }[kind];

  return (
    <div className="flex w-full max-w-xl flex-col gap-6 sm:flex-row">
      <Form {...form.props} className="w-full max-w-xs">
        {field}
      </Form>
      <pre className="h-fit min-w-0 overflow-x-auto rounded-md bg-surface-muted p-3 text-xs text-neutral-muted">
        {JSON.stringify({ [path]: kept[path as keyof Values] }, null, 2)}
      </pre>
    </div>
  );
}
