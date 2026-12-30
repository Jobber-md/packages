import type { themeVariants } from './theme-lists.js';
import type { VariantValues } from './variant-lists.js';

/**
 * The values the kit's theme has a look for: an app on the theme takes them whole,
 * `interface Variants extends ThemeVariants {}`. One that adds to them spreads `themeVariants` into
 * a list of its own.
 */
export type ThemeVariants = VariantValues<typeof themeVariants>;
