import { controlGroup, controlSize, groupButton, groupInput } from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

/**
 * Step button: the icon shrinks while held (holding repeats the step), so
 * the press reads even though the segment itself stays put. The line beside
 * it is the frame's own control border.
 */
const stepButton = [
  groupButton,
  'border-control',
  '[&>svg]:transition-[scale] [&>svg]:duration-fast [&>svg]:ease-out',
  'active:[&>svg]:scale-85',
];

export const numberInputStyles = tv({
  slots: {
    root: 'flex flex-col gap-2',
    scrubArea: 'cursor-ew-resize select-none',
    // ui-sdk marks the input inside an invalid field, not the frame: the frame reads the field.
    group: [
      controlGroup,
      'in-data-invalid:border-danger in-data-invalid:focus-within:outline-danger-focus',
    ],
    control: [groupInput, 'text-center tabular-nums'],
    decrement: [stepButton, 'border-e'],
    increment: [stepButton, 'border-s'],
  },
  variants: {
    /** The field's height: sm 32, md 36 (the default), lg 40, xl 44 px by --density, as a button's. */
    size: {
      sm: { group: controlSize.sm },
      md: { group: controlSize.md },
      lg: { group: controlSize.lg },
      xl: { group: controlSize.xl },
    },
  },
  defaultVariants: { size: 'md' },
});
