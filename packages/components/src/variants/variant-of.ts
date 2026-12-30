import type { Given } from '#/sdk/loose.js';

import type { LookAxis } from './variant-lists.js';

/**
 * What an app's looks are called, by the part's `data-slot`. Empty here, as the kit names none: an
 * app extends it with its own lists (`VariantLists` has them written out):
 *
 * ```ts
 * import type { VariantValues } from '@jobber-space/components/variants';
 *
 * declare module '@jobber-space/components/variants' {
 *   interface Variants extends VariantValues<typeof variants> {}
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
export type SlotVariant<Slot extends string, Axis extends string> =
  Variants extends Record<Slot, Record<Axis, infer Own extends string>>
    ? Own
    : Axis extends 'tone'
      ? Variants extends Record<'tone', infer Every extends string>
        ? Every
        : never
      : never;

/** The axes an app named for a part beyond the four every part has: `density` of `alert: { density: [...] }`. */
type OwnAxis<Slot extends string> =
  Variants extends Record<Slot, infer Lists> ? Exclude<keyof Lists & string, LookAxis> : never;

/**
 * How a part looks, as its props: the four axes, and each of the app's own as the attribute it is on
 * the element (`<Alert data-density="compact">`), since only the app knows its name. All of them take
 * the values the app named for the part's `data-slot`, and an axis it named none for takes nothing.
 */
export type Look<Slot extends string> = {
  /** How it looks, by the app's names: the slot's own look without one. */
  variant?: Given<SlotVariant<Slot, 'variant'>>;
  /** What it means, and its colours, by the app's names. */
  tone?: Given<SlotVariant<Slot, 'tone'>>;
  /** How large it is, by the app's names. */
  size?: Given<SlotVariant<Slot, 'size'>>;
  /** How its parts are laid out, by the app's names. */
  layout?: Given<SlotVariant<Slot, 'layout'>>;
} & { [Axis in OwnAxis<Slot> as `data-${Axis}`]?: Given<SlotVariant<Slot, Axis>> };
