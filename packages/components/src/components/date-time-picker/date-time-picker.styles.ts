import { controlText } from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

/**
 * The time in the field's box, after the day (ui-sdk's time input: two spin buttons and the
 * colon between them), each part filling with the focus colour while it has focus, as a
 * DateInput's; the rest of the picker is datePickerStyles.
 */
export const dateTimePickerStyles = tv({
  slots: {
    time: 'flex shrink-0 items-center tabular-nums',
    timeSegment: [
      'h-6 w-[2.5ch] shrink-0 rounded-sm bg-transparent px-0.5 text-center text-neutral caret-transparent outline-none',
      controlText,
      'selection:bg-transparent placeholder:text-neutral-subtle',
      'focus:bg-primary focus:text-on-primary focus:placeholder:text-on-primary',
      // The ":" between the hours and the minutes.
      'data-[type=literal]:w-auto data-[type=literal]:px-0 data-[type=literal]:text-neutral-muted',
    ],
  },
});
