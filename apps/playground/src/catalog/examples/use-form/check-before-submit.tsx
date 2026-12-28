'use client';

import { Button } from '@jobber-space/components/button';
import { FieldDescription, FieldErrors, FieldLabel } from '@jobber-space/components/field';
import { Form } from '@jobber-space/components/form';
import { Input } from '@jobber-space/components/input';
import { FormField } from '@jobber-space/form/form-field';
import { useFieldCheck } from '@jobber-space/form/use-field-check';
import { useForm, useFormStore } from '@jobber-space/form/use-form';
import type { SubmitResult } from '@jobber-space/form/use-form';

interface Values {
  code: string;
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

/* An invented server: it knows one code, and takes no orders today. */
async function checkCode(code: string) {
  await new Promise((done) => setTimeout(done, 500));

  return code === 'SPRING'
    ? ({ ok: true, percent: 10 } as const)
    : ({ ok: false, error: { detail: 'There is no such code.' } } as const);
}

async function order(): Promise<SubmitResult> {
  await new Promise((done) => setTimeout(done, 500));

  return { ok: false, error: { detail: 'No orders are taken today. Try again tomorrow.' } };
}

export default function CheckBeforeSubmit() {
  const form = useForm(schema, { defaults: { code: 'WINTER' }, onSubmit: order });
  const pending = useFormStore(form, (state) => state.pending);
  const problem = useFormStore(form, (state) => state.problem);

  // Only when asked: by the button.
  const code = useFieldCheck(form.field('code'), checkCode, { delay: false });

  return (
    <Form {...form.props} className="w-80">
      <FormField field={form.field('code')}>
        {({ value, errors, onValueChange }) => (
          <>
            <FieldLabel>Promo code</FieldLabel>
            <div className="flex gap-2">
              <Input value={value} onValueChange={onValueChange} autoComplete="off" />
              <Button
                type="button"
                variant="outline"
                disabled={code.checking}
                focusableWhenDisabled
                onClick={() => void code.run()}
              >
                Check
              </Button>
            </div>
            <FieldDescription>
              <output>
                {code.passed
                  ? `The code gives ${code.passed.percent}% off.`
                  : 'SPRING is the one that works.'}
              </output>
            </FieldDescription>
            <FieldErrors errors={errors} />
          </>
        )}
      </FormField>
      <Button {...form.submit} disabled={pending} className="self-start">
        Order
      </Button>
      {problem ? (
        <p role="alert" className="text-sm text-danger">
          {problem.detail}
        </p>
      ) : null}
    </Form>
  );
}
