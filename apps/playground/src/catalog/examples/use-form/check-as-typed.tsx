'use client';

import { Button } from '@jobber-space/components/button';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { TextField } from '@jobber-space/form/fields/text-field';
import { useFieldCheck } from '@jobber-space/form/use-field-check';
import { useForm, useFormStore } from '@jobber-space/form/use-form';

interface Values {
  address: string;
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
    validate(value: unknown) {
      const { address } = value as Values;

      return /^[a-z\d-]{3,}$/.test(address)
        ? { value: value as Values }
        : {
            issues: [
              { path: ['address'], message: 'Three or more small letters, digits or hyphens.' },
            ],
          };
    },
  },
};

/* An invented server, where two addresses are taken. */
async function checkAddress(address: string) {
  await new Promise((done) => setTimeout(done, 700));

  return ['north', 'south'].includes(address)
    ? ({ ok: false, error: { detail: `${address}.example.com is taken.` } } as const)
    : ({ ok: true } as const);
}

export default function CheckAsTyped() {
  const form = useForm(schema, {
    defaults: { address: '' },
    onSubmit: (values) => checkAddress(values.address),
    onSuccess: (_result, { address }) => {
      toast.success(`${address}.example.com is yours`);
    },
  });
  const pending = useFormStore(form, (state) => state.pending);
  const address = useFieldCheck(form.field('address'), checkAddress);

  return (
    <Form {...form.props} className="w-80">
      <TextField
        field={form.field('address')}
        label="Address"
        placeholder="riverside"
        autoComplete="off"
        description={
          <output>
            {address.checking
              ? 'Checking…'
              : address.passed
                ? 'This address is free.'
                : 'North and south are taken.'}
          </output>
        }
        required
      />
      <Button {...form.submit} disabled={pending} className="self-start">
        Take the address
      </Button>
    </Form>
  );
}
