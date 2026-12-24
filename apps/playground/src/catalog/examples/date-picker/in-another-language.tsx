'use client';

import type { DateErrorText } from '@jobber-space/components/date-picker';
import { DateField } from '@jobber-space/form/fields/date-field';
import { DateTimeField } from '@jobber-space/form/fields/date-time-field';
import { useForm } from '@jobber-space/form/use-form';

interface Values {
  dueOn: string | null;
  remindAt: string | null;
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
    validate: (value: unknown) => ({ value: value as Values }),
  },
};

const errorText: DateErrorText = (error, { example, min, max }) => {
  switch (error) {
    case 'incomplete':
      return `Geben Sie das ganze Datum ein, zum Beispiel ${example}.`;
    case 'before-min':
      return `Wählen Sie ${min} oder später.`;
    case 'after-max':
      return `Wählen Sie ${max} oder früher.`;
    case 'time-incomplete':
      return 'Geben Sie die ganze Uhrzeit ein, zum Beispiel 09:30.';
    default:
      return `Dieses Datum geht nicht. Geben Sie es so ein: ${example}.`;
  }
};

/** Every text of a date field, written once for all of an app's; an app takes them from its catalog. */
const german = {
  locale: 'de',
  errorText,
  exampleText: (example: string) => `Zum Beispiel ${example}`,
  // The calendar button's name: the chosen day in full, or `null` while there is none.
  chooseText: (date: string | null) => (date ? `Datum wählen, ${date}` : 'Datum wählen'),
  calendarLabels: {
    previous: 'Voriger Monat',
    next: 'Nächster Monat',
    month: 'Monat',
    year: 'Jahr',
  },
  clearLabel: 'Leeren',
};

export default function InAnotherLanguage() {
  const form = useForm(schema, {
    defaults: { dueOn: '2026-11-20', remindAt: null },
    onSubmit: async () => undefined,
  });

  return (
    <div lang="de" className="flex w-72 flex-col gap-4">
      <DateField field={form.field('dueOn')} label="Fällig am" {...german} />
      <DateTimeField
        field={form.field('remindAt')}
        label="Erinnerung"
        timeLabel="Uhrzeit"
        {...german}
      />
    </div>
  );
}
