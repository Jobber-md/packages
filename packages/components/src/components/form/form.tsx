'use client';

import type { ComponentProps } from 'react';

import { withLook } from '#/sdk/look.js';
import type { Look } from '#/variants/variant-of.js';

/**
 * The form element of our forms (useForm): validation is the schema's, not the browser's (its
 * bubbles would show first). A POST, though onSubmit always stops the browser's own submit:
 * Enter pressed before the page hydrates submits it natively, and a GET would put the fields,
 * a password or a code among them, in the address, the history and the server's log.
 *
 * A form whose `action` is a function (a server action, `useActionState`) is React's to
 * submit: its own submit isn't stopped then, or React would never call the action.
 */
export function Form({ onSubmit, ...props }: ComponentProps<'form'> & Look<'form'>) {
  return (
    <form
      data-slot="form"
      method="post"
      noValidate
      onSubmit={(event) => {
        event.stopPropagation();

        if (typeof props.action !== 'function') {
          event.preventDefault();
        }

        onSubmit?.(event);
      }}
      {...withLook('form', props)}
    />
  );
}
