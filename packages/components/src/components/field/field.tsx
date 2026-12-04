'use client';

import * as Sdk from '@ui-sdk/react/field';
import type { ComponentProps } from 'react';

import { Separator } from '#/components/separator/separator.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { cn, mergeClass } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { fieldStyles } from './field.styles.js';

const styles = fieldStyles();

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

type SdkFieldProps = ComponentProps<typeof Sdk.Field>;

export type FieldProps = Loose<SdkFieldProps> & VariantProps<typeof fieldStyles>;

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
 * `field-description`, `field-error`.
 *
 * `invalid` is the form's word (useForm): `true` shows the errors now, `false` none.
 * Left out, the field shows the browser's own validation after a submit, which a `Form`
 * (`noValidate`) never has.
 */
export function Field({ orientation, className, ...props }: FieldProps) {
  return (
    <Sdk.Field
      {...defined(props)}
      data-orientation={orientation ?? 'vertical'}
      className={mergeClass(fieldStyles({ orientation }).root(), className)}
    />
  );
}

/** Fields one under another; a responsive field inside switches to a row by this group's width. */
export function FieldGroup({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="field-group" className={cn(styles.group(), className)} {...props} />;
}

/** The label and the description together: the left side of a field in a row. */
export function FieldContent({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="field-content" className={cn(styles.content(), className)} {...props} />;
}

/** A field's name when there is no control to label: a value, a set of buttons. */
export function FieldTitle({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="field-title" className={cn(styles.title(), className)} {...props} />;
}

/** A line between the fields of a FieldGroup (ui-sdk's Separator: its `data-slot` is `separator`). */
export function FieldSeparator(props: ComponentProps<typeof Separator>) {
  return <Separator {...props} />;
}

type SdkFieldLabelProps = ComponentProps<typeof Sdk.FieldLabel>;

/**
 * Names the field's control; pressing it focuses the control, or toggles a checkbox or a
 * switch. For a control that isn't a labelable element (a date picker's trigger, a group
 * of buttons) it can be another element, `render={<div />}`, and still names it.
 */
export function FieldLabel({ className, ...props }: Loose<SdkFieldLabelProps>) {
  return <Sdk.FieldLabel {...defined(props)} className={mergeClass(styles.label(), className)} />;
}

type SdkFieldControlProps = ComponentProps<typeof Sdk.FieldControl>;

export type FieldControlProps = Loose<SdkFieldControlProps>;

/**
 * A native control ui-sdk doesn't ship, wired to the field: an `<input>`, or another element
 * through `render` (`render={<select />}`). A text input is `Input`, a multi-line one `Textarea`.
 */
export function FieldControl({ className, ...props }: FieldControlProps) {
  return (
    <Sdk.FieldControl {...defined(props)} className={mergeClass(styles.control(), className)} />
  );
}

type SdkFieldDescriptionProps = ComponentProps<typeof Sdk.FieldDescription>;

/** Named, so a package that wraps it can declare its own props without naming ui-sdk's types. */
export type FieldDescriptionProps = Loose<SdkFieldDescriptionProps>;

export function FieldDescription({ className, ...props }: FieldDescriptionProps) {
  return (
    <Sdk.FieldDescription
      {...defined(props)}
      className={mergeClass(styles.description(), className)}
    />
  );
}

type SdkFieldErrorProps = ComponentProps<typeof Sdk.FieldError>;

/** Named, so a package that wraps it can declare its own props without naming ui-sdk's types. */
export type FieldErrorProps = Loose<SdkFieldErrorProps>;

/** The field's error while it shows as invalid; `match` with the form's own text. */
export function FieldError({ className, ...props }: FieldErrorProps) {
  return <Sdk.FieldError {...defined(props)} className={mergeClass(styles.error(), className)} />;
}

/**
 * A form's errors of the field, in its own text (`useField` of @jobber-space/form gives them): none
 * renders nothing, one a line, several a list, each read with the control
 * (`aria-describedby`). Under the control and its description, which stays.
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
    <FieldError match render={<ul />} className={cn(styles.errorList(), className)}>
      {errors.map((error) => (
        <li key={error}>{error}</li>
      ))}
    </FieldError>
  );
}
