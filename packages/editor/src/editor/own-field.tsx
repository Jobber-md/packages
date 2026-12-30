'use client';

import type { ComponentProps, ReactNode } from 'react';

import { Field, useFieldControl } from '@jobber-space/components/field';

export interface OwnFieldProps {
  children: ReactNode;
}

/**
 * Keeps a control of the editor out of the Field around the editor, whose one control is the
 * text: a tool or a picture's caption would take that field's `id`, its description and its
 * name, and the field's label would then focus it in place of the text. A Field inside a Field
 * is the boundary ui-sdk has for this. Its element has no box (required.css), so the toolbar still
 * sticks to the editor's edge, and a slot of its own, so a field's look doesn't reach it.
 */
export function OwnField({ children }: OwnFieldProps) {
  // The outer field turned off still turns off what is inside.
  const disabled = useFieldControl()?.disabled;

  return (
    <Field disabled={disabled} render={renderOwnField}>
      {children}
    </Field>
  );
}

const renderOwnField = (props: ComponentProps<'div'>) => (
  <div {...props} data-slot="text-editor-own-field" />
);
