import type { StandardSchemaV1 } from '@standard-schema/spec';

import { useFieldCheck } from '@jobber-space/form/use-field-check';
import { useForm } from '@jobber-space/form/use-form';

// What a check gets and gives, typed by the path and by the client's result. A type check alone.

interface Values {
  address: string;
  code?: string | null;
}

declare const schema: StandardSchemaV1<Values>;

type Checked =
  | { readonly ok: true; readonly status: 200; readonly data: { readonly percent: number } }
  | {
      readonly ok: false;
      readonly status: 404;
      readonly error: { readonly detail: string; readonly code: 'codes.unknown' };
    };

declare function checkCode(code: string, options: { signal: AbortSignal }): Promise<Checked>;

export function Checks() {
  const form = useForm(schema, { defaults: { address: '' }, onSubmit: async () => undefined });

  // A client's result as it is, over a path that may hold none: the check gets a value.
  const code = useFieldCheck(form.field('code'), (value, signal) => checkCode(value, { signal }), {
    delay: false,
  });

  code.passed?.data.percent satisfies number | undefined;
  // @ts-expect-error Nothing has passed yet.
  code.passed.data satisfies { percent: number };
  void code.run();

  // An answer written by hand, and nothing where there is nothing to say.
  const address = useFieldCheck(form.field('address'), async (value) => {
    if (value === 'away') {
      return undefined;
    }

    return value === 'north'
      ? { ok: false as const, error: { detail: 'Taken.' } }
      : { ok: true as const };
  });

  address.checking satisfies boolean;

  // @ts-expect-error A refusal is a problem: its `detail`, not a text alone.
  useFieldCheck(form.field('address'), async () => 'Taken.');
}
