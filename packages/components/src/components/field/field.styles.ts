import { control, fieldLabel } from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

/*
 * A field in a row is a grid of two columns: the label and description (FieldContent) on
 * the left, everything else in the control's column on the right (--width-field-control, 17rem by default,
 * set per field or group with `[--width-field-control:…]`). A full-width control (an
 * input, a select) fills the column, a small one (a switch, badges, a value) keeps its
 * size at the end, and FieldError goes under the control. The control lines up with the
 * label's first line.
 */
// Spelled out in full, not built: Tailwind finds classes by reading the source.
const row = [
  'grid grid-cols-[minmax(0,1fr)_minmax(0,var(--width-field-control,17rem))] items-start gap-x-6 gap-y-1.5',
  '[&>:not([data-slot=field-content])]:col-start-2',
  '[&>:not([data-slot=field-content]):not([data-slot=field-error])]:justify-self-end',
  // With an error the label's side spans both lines, so the error sits right under the control.
  '[&:has(>[data-slot=field-error])>[data-slot=field-content]]:row-span-2',
];

/** The same row from the group's `@md` width up (FieldGroup is the container); a column below. */
const responsiveRow = [
  '@md/field-group:grid @md/field-group:grid-cols-[minmax(0,1fr)_minmax(0,var(--width-field-control,17rem))] @md/field-group:items-start @md/field-group:gap-x-6 @md/field-group:gap-y-1.5',
  '@md/field-group:[&>:not([data-slot=field-content])]:col-start-2',
  '@md/field-group:[&>:not([data-slot=field-content]):not([data-slot=field-error])]:justify-self-end',
  '@md/field-group:[&:has(>[data-slot=field-error])>[data-slot=field-content]]:row-span-2',
];

export const fieldStyles = tv({
  slots: {
    root: 'flex min-w-0 gap-2',
    // The container a responsive field measures itself against.
    group: '@container/field-group flex min-w-0 flex-col gap-4',
    content: 'flex min-w-0 flex-col gap-1',
    label: fieldLabel,
    // A field's name when it has no control to label (a value, a group of buttons).
    title: fieldLabel,
    control: control,
    description: 'text-sm text-neutral-muted',
    // Fades in when it mounts (ui-sdk renders it while the field shows as invalid), so it
    // doesn't pop; `@starting-style`, as ui-sdk marks no first frame. It leaves at once.
    error: 'text-sm text-danger transition-opacity duration-normal ease-out starting:opacity-0',
    // Several errors of one field (FieldErrors): a list under the control.
    errorList: 'flex list-disc flex-col gap-0.5 ps-5',
  },
  variants: {
    orientation: {
      vertical: { root: 'flex-col' },
      horizontal: { root: row },
      responsive: { root: ['flex-col', responsiveRow] },
    },
  },
  defaultVariants: {
    orientation: 'vertical',
  },
});
