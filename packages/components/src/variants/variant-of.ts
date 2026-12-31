import type { Given } from '#/sdk/loose.js';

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

/** The axes an app named for every part, by a list beside the parts: `tone: ['danger']`. */
type EveryPart = {
  [Axis in keyof Variants as Variants[Axis] extends string ? Axis : never]: Variants[Axis];
};

/** The axes an app named for one part. */
type OwnOf<Slot extends string> =
  Variants extends Record<Slot, infer Lists> ? Lists : Record<never, never>;

/**
 * One axis of a part: what the app named for its `data-slot`, else what it named for every part, and
 * nothing where it named nothing.
 */
export type SlotVariant<Slot extends string, Axis extends string> =
  OwnOf<Slot> extends Record<Axis, infer Own extends string>
    ? Own
    : EveryPart extends Record<Axis, infer Every extends string>
      ? Every
      : never;

/**
 * How a part looks, as its props: each axis the app named for the part's `data-slot` or for every
 * part, by the app's name for it (`<Badge tone="danger" rounded="full">`), with the values the app
 * named. The kit names none, so with no list a part takes none. `withVariants` tells the parts the
 * names as they run.
 */
export type Look<Slot extends string> = {
  // Both are `never` in the kit itself, whose lists are empty.
  // oxlint-disable-next-line typescript/no-redundant-type-constituents
  [Axis in (keyof OwnOf<Slot> | keyof EveryPart) & string]?: Given<SlotVariant<Slot, Axis>>;
};
