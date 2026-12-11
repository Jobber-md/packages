'use client';

import * as Headless from '@ui-sdk/react/field';
import type { ComponentProps } from 'react';

import { Separator } from '#/components/separator/separator.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';

import type { FieldOrientation } from './field-variants.js';

// The types the parts' props name (their `className` and children may be functions of a
// state, `render` takes a RenderProp): exported, so a package that wraps the parts can
// declare its own types without reaching into ui-sdk (TS2883).
export { useFieldControl } from '@ui-sdk/react/field';
export type {
  FieldDescriptionState,
  FieldErrorState,
  FieldState,
  ValidityKey,
} from '@ui-sdk/react/field';
export type { RenderProp } from '@ui-sdk/react/primitive';

type HeadlessFieldProps = ComponentProps<typeof Headless.Field>;

export type FieldProps = Loose<HeadlessFieldProps> & {
  /** `vertical` (the default), `horizontal`, or `responsive`: a row from its FieldGroup's `@md` width up. */
  orientation?: FieldOrientation | undefined;
};

/**
 * A label, a control, a description and an error. `orientation`: `vertical` (the
 * default) stacks them; `horizontal` puts FieldContent (the label and description)
 * on the left and the control on the right; `responsive` is a column on a narrow
 * FieldGroup and a row from its `@md` width up:
 *
 *   <FieldGroup>
 *     <Field orientation="responsive">
 *       <FieldContent>
 *         <FieldLabel>Name</FieldLabel>
 *         <FieldDescription>Shown in emails.</FieldDescription>
 *       </FieldContent>
 *       <Input />
 *       <FieldError />
 *     </Field>
 *     <FieldSeparator />
 *     …
 *   </FieldGroup>
 *
 * In a row the control sits in a column of --width-field-control (17rem unless set): a full-width control
 * fills it, a small one keeps its size at the end, the error goes under it. Another
 * width for a field or a group: `className="[--width-field-control:24rem]"`.
 *
 * On ui-sdk. A field wires its label, description and error to the ui-sdk control inside it
 * (Input, Textarea, NumberInput, Checkbox, Switch, RadioGroup, Slider, Select…): the `id`,
 * `for`, `aria-labelledby`, `aria-describedby` and `aria-invalid`. Only ui-sdk's controls
 * join it; a native one goes through FieldControl. One control per field: each takes the
 * field's id and name, so several checkboxes go in a CheckboxGroup, radios in a RadioGroup.
 * Each part's `data-slot` is ui-sdk's: `field`, `field-label`, `field-control`,
 * `field-description`, `field-error`. Their look is CSS (field.css), by `data-orientation`.
 *
 * `invalid` is the form's word (useForm): `true` shows the errors now, `false` none.
 * Left out, the field shows the browser's own validation after a submit, which a `Form`
 * (`noValidate`) never has.
 */
export function Field({ orientation = 'vertical', ...props }: FieldProps) {
  return <Headless.Field {...defined(props)} data-orientation={orientation} />;
}

/** Fields one under another; a responsive field inside switches to a row by this group's width. */
export function FieldGroup(props: ComponentProps<'div'>) {
  return <div data-slot="field-group" {...props} />;
}

/** The label and the description together: the left side of a field in a row. */
export function FieldContent(props: ComponentProps<'div'>) {
  return <div data-slot="field-content" {...props} />;
}

/** A field's name when there is no control to label: a value, a set of buttons. */
export function FieldTitle(props: ComponentProps<'div'>) {
  return <div data-slot="field-title" {...props} />;
}

/** A line between the fields of a FieldGroup (ui-sdk's Separator: its `data-slot` is `separator`). */
export function FieldSeparator(props: ComponentProps<typeof Separator>) {
  return <Separator {...props} />;
}

type HeadlessFieldLabelProps = ComponentProps<typeof Headless.FieldLabel>;

/**
 * Names the field's control; pressing it focuses the control, or toggles a checkbox or a
 * switch. For a control that isn't a labelable element (a date picker's trigger, a group
 * of buttons) it can be another element, `render={<div />}`, and still names it.
 */
export function FieldLabel(props: Loose<HeadlessFieldLabelProps>) {
  return <Headless.FieldLabel {...defined(props)} />;
}

type HeadlessFieldControlProps = ComponentProps<typeof Headless.FieldControl>;

export type FieldControlProps = Loose<HeadlessFieldControlProps>;

/**
 * A native control ui-sdk doesn't ship, wired to the field: an `<input>`, or another element
 * through `render` (`render={<select />}`). A text input is `Input`, a multi-line one `Textarea`.
 */
export function FieldControl(props: FieldControlProps) {
  return <Headless.FieldControl {...defined(props)} />;
}

type HeadlessFieldDescriptionProps = ComponentProps<typeof Headless.FieldDescription>;

/** Named, so a package that wraps it can declare its own props without naming ui-sdk's types. */
export type FieldDescriptionProps = Loose<HeadlessFieldDescriptionProps>;

export function FieldDescription(props: FieldDescriptionProps) {
  return <Headless.FieldDescription {...defined(props)} />;
}

type HeadlessFieldErrorProps = ComponentProps<typeof Headless.FieldError>;

/** Named, so a package that wraps it can declare its own props without naming ui-sdk's types. */
export type FieldErrorProps = Loose<HeadlessFieldErrorProps>;

/** The field's error while it shows as invalid; `match` with the form's own text. */
export function FieldError(props: FieldErrorProps) {
  return <Headless.FieldError {...defined(props)} />;
}

/**
 * A form's errors of the field, in its own text (`useField` of @jobber-space/form gives them): none
 * renders nothing, one a line, several a list, each read with the control
 * (`aria-describedby`). Under the control and its description, which stays. A list is a `<ul>`,
 * which field.css draws with its bullets.
 */
export function FieldErrors({
  errors,
  className,
}: {
  errors: readonly string[];
  className?: string;
}) {
  if (errors.length === 0) {
    return null;
  }

  if (errors.length === 1) {
    return (
      <FieldError match className={className}>
        {errors[0]}
      </FieldError>
    );
  }

  return (
    <FieldError match render={<ul />} className={className}>
      {errors.map((error) => (
        <li key={error}>{error}</li>
      ))}
    </FieldError>
  );
}
