'use client';

import { useRef } from 'react';

import type { FieldBinding } from './use-form.js';

/** What a Field root takes of a field's binding: `<Field {...useFieldRoot(binding)} name={…}>`. */
export interface FieldRootProps {
  /** Present once the person has left the field, as Base UI's Field marks it: `data-touched:…`. */
  'data-touched': '' | undefined;
  /** Present while the value differs from the starting point: `data-dirty:…`. */
  'data-dirty': '' | undefined;
  onFocus: () => void;
  onBlur: () => void;
}

/**
 * Where a field stands, on its Field root to style by, and the blur once focus has left the
 * whole field, not one of its parts: a date's input for its calendar button, or a select's
 * trigger for its list. A popup is rendered elsewhere in the page, yet React's focus events
 * bubble to the root through the portal, so the focus that follows a blur inside the field
 * cancels it; the check waits for that focus, which comes in the same task.
 */
export function useFieldRoot({
  touched,
  dirty,
  onBlur,
}: Pick<FieldBinding<unknown>, 'touched' | 'dirty' | 'onBlur'>): FieldRootProps {
  const within = useRef(false);

  return {
    'data-touched': touched ? '' : undefined,
    'data-dirty': dirty ? '' : undefined,
    onFocus: () => {
      within.current = true;
    },
    onBlur: () => {
      within.current = false;

      setTimeout(() => {
        if (!within.current) {
          onBlur();
        }
      });
    },
  };
}
