'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';

import { createFieldCheck } from './field-check.js';
import type { CheckValue, FieldCheckState } from './field-check.js';
import type { FieldRef, SubmitResult } from './use-form.js';

export interface FieldCheckOptions {
  /**
   * How long typing rests before the value is checked, in milliseconds: 300 by default. `false`
   * checks nothing by itself, only when `run` is called: a button's click, a field left.
   */
  delay?: number | false | undefined;
}

/** What `useFieldCheck` gives: where the check stands, and a check now. */
export interface FieldCheck<Result extends SubmitResult> extends FieldCheckState<
  Extract<Result, { ok: true }>
> {
  /**
   * Checks the value now, without the pause. One on its way for the same value is not sent twice.
   * What the check throws goes on to the caller.
   */
  run: () => Promise<void>;
}

/**
 * A field checked by a server before the submit, as it is typed: a name already taken, what a
 * code gives. `check` returns a client's result as it is; refused, its `detail` shows under the
 * field until the value changes, as `form.refuse` would show it, and taken, it is `passed`.
 *
 * ```tsx
 * const address = useFieldCheck(form.field('address'), (value, signal) =>
 *   api.checkAddress(value, { signal }),
 * );
 *
 * <TextField
 *   field={form.field('address')}
 *   label="Address"
 *   description={address.passed ? 'This address is free.' : 'Letters, digits and hyphens.'}
 * />
 * ```
 *
 * It asks only about a value the person or the app has changed, that isn't empty and that the
 * schema takes. A change stops the check on its way (`signal`), and so does a submit, which it
 * never holds: the server decides there.
 */
export function useFieldCheck<Value, Result extends SubmitResult>(
  field: FieldRef<Value>,
  check: CheckValue<Value, Result>,
  { delay = 300 }: FieldCheckOptions = {},
): FieldCheck<Result> {
  const [checker] = useState(() => createFieldCheck<Value, Result>());
  const { checking, passed } = useSyncExternalStore(checker.subscribe, checker.get, checker.get);

  // The newest one, whatever render the check runs after.
  useEffect(() => checker.setCheck(check));
  useEffect(() => checker.watch(field, delay), [checker, field, delay]);

  return { checking, passed, run: checker.run };
}
