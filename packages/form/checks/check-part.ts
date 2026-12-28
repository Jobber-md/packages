import type { StandardSchemaV1 } from '@standard-schema/spec';

import { useForm } from '@jobber-space/form/use-form';

// The paths a part of the form is checked by. A type check alone.

interface Values {
  email: string;
  company: { name: string };
  guests: { name: string }[];
}

declare const schema: StandardSchemaV1<Values>;

/** The steps of a form, each with its paths, written out beside it. */
const steps = {
  account: ['email'],
  company: ['company', 'guests.0.name'],
} as const;

export function Parts(step: keyof typeof steps) {
  const form = useForm(schema, { defaults: {} as Values, onSubmit: async () => undefined });

  form.check(['email', 'company.name']) satisfies boolean;
  form.check(steps[step]);
  // @ts-expect-error No such path.
  form.check(['phone']);
  // @ts-expect-error Paths, not one path.
  form.check('email');
}
