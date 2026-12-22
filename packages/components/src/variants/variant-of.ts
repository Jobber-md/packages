/**
 * What an app's own look calls its variants. Empty here: an app that writes its own CSS for a part
 * declares the values that CSS has, and they replace the kit theme's, all of them:
 *
 * ```ts
 * import type { ThemeVariants } from '@jobber-space/components/variants';
 *
 * declare module '@jobber-space/components/variants' {
 *   interface Variants {
 *     tone: 'neutral' | 'danger';
 *     button: { variant: 'ink' | 'quiet'; size: 'sm' | 'md' };
 *     toggleGroup: ThemeVariants['toggleGroup'];
 *   }
 * }
 * ```
 *
 * The parts write a value on the element as it is (`data-variant="ink"`), and the app's CSS says
 * how it looks. What isn't declared keeps the values of the kit's theme, so an app that takes the
 * theme whole declares nothing. No type can tell whether a value has its rule in the CSS.
 */
// An interface, and empty, for an app to add to: a type alias can't be.
// oxlint-disable-next-line typescript/no-empty-interface, typescript/no-empty-object-type
export interface Variants {}

/** One axis of a part: the app's values where it declared them, else the kit theme's. */
export type VariantOf<Part extends string, Axis extends string, Theme extends string> =
  Variants extends Record<Part, Record<Axis, infer Own extends string>> ? Own : Theme;

/** The tones: the app's where it declared them, else the kit theme's. */
export type ToneOf<Theme extends string> =
  Variants extends Record<'tone', infer Own extends string> ? Own : Theme;
