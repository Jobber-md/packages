import type { StandardSchemaV1 } from '@standard-schema/spec';

import { useForm } from '@jobber-space/form/use-form';

// What `onFieldChange` takes: a listener by path, typed by its value. A type check alone.

interface Values {
  flow: 'sales' | 'support';
  language: string | null;
  hours: { start: string; end: string };
}

declare const schema: StandardSchemaV1<Values>;

const defaults: Values = { flow: 'sales', language: null, hours: { start: '', end: '' } };

export function Listeners() {
  useForm(schema, {
    defaults,
    onSubmit: async () => undefined,
    onFieldChange: {
      flow: (flow, form) => {
        flow satisfies 'sales' | 'support';
        form.setValue('language', null);
      },
      'hours.start': (start) => start satisfies string,
      hours: (hours) => hours.end satisfies string,
    },
  });
}

export function WrongListeners() {
  useForm(schema, {
    defaults,
    onSubmit: async () => undefined,
    onFieldChange: {
      flow: (flow, form) => {
        // @ts-expect-error A flow is one of its values, not any text.
        flow satisfies 'other';
        // @ts-expect-error The language takes a text or none.
        form.setValue('language', 1);
      },
      // @ts-expect-error No such path.
      lang: () => undefined,
    },
  });
}
