import { fieldLabel, gaugeFill, gaugeTone } from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

export const meterStyles = tv({
  slots: {
    root: 'grid w-full grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2',
    label: fieldLabel,
    value: 'col-start-2 text-sm text-neutral-muted tabular-nums',
    track: 'col-span-2 h-2 w-full overflow-hidden rounded-full bg-neutral-subtle',
    indicator: ['h-full rounded-full', gaugeFill],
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
