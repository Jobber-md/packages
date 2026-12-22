import type { buttonVariants } from '#/components/button/button-variants.js';
import type { toggleGroupVariants } from '#/components/toggle-group/toggle-group-variants.js';
import type { tones } from '#/styles/tone.js';

type Values<Axes extends Record<string, readonly string[]>> = {
  [Axis in keyof Axes]: Axes[Axis][number];
};

/**
 * The values the kit's theme has a look for, by part: an app that keeps the theme for some parts
 * names them in its own `Variants` (`toggleGroup: ThemeVariants['toggleGroup']`), or adds to them.
 */
export type ThemeVariants = {
  tone: (typeof tones)[number];
  button: Omit<Values<typeof buttonVariants>, 'tone'>;
  toggleGroup: Values<typeof toggleGroupVariants>;
};
