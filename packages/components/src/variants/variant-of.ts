import type { LookAxis } from './variant-lists.js';

/**
 * What an app's looks are called, by the part's `data-slot`. Empty here, as the kit names none: an
 * app extends it with its own lists (`VariantLists` has the example), or with the theme's whole,
 *
 * ```ts
 * import type { ThemeVariants } from '@jobber-space/components/variants';
 *
 * declare module '@jobber-space/components/variants' {
 *   interface Variants extends ThemeVariants {}
 * }
 * ```
 *
 * The parts write a value on the element as it is (`data-variant="quiet"`), and the app's CSS says
 * how it looks. A value the app doesn't name is a type error; `checkVariants` holds the lists to the
 * CSS, which no type sees.
 */
// An interface, and empty, for an app to add to: a type alias can't be.
// oxlint-disable-next-line typescript/no-empty-interface, typescript/no-empty-object-type
export interface Variants {}

/**
 * One axis of a part: what the app named for its `data-slot`, and nothing where it named nothing. A
 * tone is the part's own list where it has one, else the app's for every part.
 */
export type SlotVariant<Slot extends string, Axis extends LookAxis> =
  Variants extends Record<Slot, Record<Axis, infer Own extends string>>
    ? Own
    : Axis extends 'tone'
      ? Variants extends Record<'tone', infer Every extends string>
        ? Every
        : never
      : never;
