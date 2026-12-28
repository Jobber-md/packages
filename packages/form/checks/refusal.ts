import type { StandardSchemaV1 } from '@standard-schema/spec';

import { useForm, useFormStore } from '@jobber-space/form/use-form';

// What a refusal is to the form: a problem, typed as the result onSubmit gives. A type check alone.

interface Values {
  email: string;
}

declare const schema: StandardSchemaV1<Values>;

/** A problem as an API's client gives it: RFC 9457's members, and its codes. */
interface Problem<Code extends string> {
  readonly type?: string;
  readonly title?: string;
  readonly status?: number;
  readonly detail: string;
  readonly code: Code;
  readonly fields?: Readonly<Record<string, readonly string[]>>;
}

/** A call's result as an API's client gives it: the status, and the problem with its codes. */
type Saved =
  | { readonly ok: true; readonly status: 201; readonly data: { readonly id: string } }
  | { readonly ok: false; readonly status: 409; readonly error: Problem<'users.email-taken'> }
  | { readonly ok: false; readonly status: 400; readonly error: Problem<'validation'> };

declare function save(values: Values): Promise<Saved>;

export function ClientResult() {
  useForm(schema, {
    defaults: { email: '' },
    onSubmit: (values) => save(values),
    onError: (problem) => {
      problem.detail satisfies string;
      problem.code satisfies 'users.email-taken' | 'validation';
      // @ts-expect-error The codes are the result's own.
      problem.code satisfies 'users.email-taken';
    },
  });
}

export function NotAProblem() {
  useForm(schema, {
    defaults: { email: '' },
    // @ts-expect-error A refusal is a problem: its `detail`, not a `text`.
    onSubmit: async () => ({ ok: false as const, error: { text: 'The account was not created.' } }),
  });
}

export function ProblemInTheForm() {
  const form = useForm(schema, {
    defaults: { email: '' },
    onSubmit: (values) => save(values),
  });
  const problem = useFormStore(form, (state) => state.problem);

  problem satisfies Problem<'users.email-taken' | 'validation'> | null;
  // @ts-expect-error There may be none.
  problem satisfies Problem<'users.email-taken' | 'validation'>;
  // @ts-expect-error The codes are the result's own.
  problem?.code satisfies 'users.email-taken' | undefined;
}

export function RefusedOutsideASubmit() {
  const form = useForm(schema, {
    defaults: { email: '' },
    refusals: { email: 'Taken' },
    onSubmit: async () => undefined,
  });

  form.refuse('email', 'Taken');
  form.refuse('email', undefined);
  // @ts-expect-error No such path.
  form.refuse('name', 'Taken');

  useForm(schema, {
    defaults: { email: '' },
    // @ts-expect-error No such path.
    refusals: { name: 'Taken' },
    onSubmit: async () => undefined,
  });
}
