import { controlGroup, controlSize, controlText } from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

/**
 * A date or a time typed part by part: the field's box (`controlGroup`: the control's
 * border, the focus outline while a part has focus, red while invalid), and in it each part
 * a small input that fills with the focus colour while it has focus, as the time of the
 * DateTimePicker does. The text between parts (dots, colons) is muted.
 */
export const dateInputStyles = tv({
  slots: {
    // No buttons in it, so it clips what a narrow field can't hold, as the group used to.
    root: [controlGroup, 'cursor-text overflow-hidden px-2.5 tabular-nums'],
    // As wide as its digits (tabular, a `ch` each) and half a digit for its focus fill's padding.
    segment: [
      'h-6 w-[2.5ch] shrink-0 rounded-sm bg-transparent px-0.5 text-center text-neutral caret-transparent outline-none',
      controlText,
      'selection:bg-transparent placeholder:text-neutral-subtle',
      'focus:bg-primary focus:text-on-primary focus:placeholder:text-on-primary',
      'disabled:cursor-not-allowed',
      'data-[type=dayPeriod]:w-[3.5ch] data-[type=year]:w-[4.5ch]',
      'data-[type=literal]:w-auto data-[type=literal]:px-0 data-[type=literal]:text-neutral-muted',
    ],
  },
  variants: {
    /** The field's height: sm 32, md 36 (the default), lg 40, xl 44 px by --density, as a button's. */
    size: {
      sm: { root: controlSize.sm },
      md: { root: controlSize.md },
      lg: { root: controlSize.lg },
      xl: { root: controlSize.xl },
    },
  },
  defaultVariants: { size: 'md' },
});
