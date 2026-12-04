import { fieldLabel, gaugeFill, gaugeTone } from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

export const progressStyles = tv({
  slots: {
    root: 'grid w-full grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2',
    label: fieldLabel,
    value: 'col-start-2 text-sm text-neutral-muted tabular-nums',
    track: 'col-span-2 h-2 w-full overflow-hidden rounded-full bg-neutral-subtle',
    // ui-sdk sets the width inline. Width rather than scale-x: scaling would
    // squash the rounded ends. Linear, as progress is steady motion, so a run of
    // updates reads as one movement instead of a stutter of decelerations.
    // Indeterminate (value null) gets no width from ui-sdk: a 40% bar slides
    // across the track; with reduced motion the full track pulses instead.
    indicator: [
      gaugeFill,
      'h-full rounded-full transition-[width] duration-slow ease-linear',
      'data-indeterminate:w-2/5 data-indeterminate:animate-progress-indeterminate',
      'motion-reduce:data-indeterminate:w-full motion-reduce:data-indeterminate:animate-pulse',
    ],
  },
  variants: {
    /** The fill's colour, as a Badge's: `success` for a goal met, `danger` past a limit. */
    tone: {
      neutral: { root: gaugeTone.neutral },
      primary: { root: gaugeTone.primary },
      success: { root: gaugeTone.success },
      warning: { root: gaugeTone.warning },
      danger: { root: gaugeTone.danger },
      info: { root: gaugeTone.info },
    },
  },
  defaultVariants: { tone: 'primary' },
});
