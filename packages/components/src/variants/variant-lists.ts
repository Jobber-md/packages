/**
 * One part's lists: by an axis's name, the values it has. An axis is a prop of the part and an attribute
 * on its element, `size` and `data-size`, and every name is the app's: `variant`, `density`. It is lower
 * case, none of those a state is written by (`open`, `side`) and no prop's (`title`), as `checkVariants`
 * says.
 */
export interface SlotLists {
  readonly [axis: string]: readonly string[];
}

/**
 * An app's variants, written once as lists: by the part's `data-slot`, then by axis. A list beside the
 * parts, `tone: ['danger']`, is an axis of every part that has none of that name of its own. The types
 * come from them (`VariantValues`), and `checkVariants` holds them to the CSS.
 */
export type VariantLists = Readonly<Record<string, SlotLists | readonly string[]>>;

/**
 * The values of the lists as types, for an app to extend `Variants` with:
 *
 * ```ts
 * // variants.ts
 * import type { VariantLists, VariantValues } from '@jobber-space/components/variants';
 *
 * export const variants = {
 *   tone: ['neutral', 'danger'],
 *   button: { variant: ['outline', 'ghost'], size: ['sm', 'lg'] },
 *   'table-cell': { variant: ['name', 'meta'] },
 *   alert: { density: ['compact', 'airy'] },
 * } as const satisfies VariantLists;
 *
 * declare module '@jobber-space/components/variants' {
 *   interface Variants extends VariantValues<typeof variants> {}
 * }
 * ```
 *
 * The look without a variant is the slot's own rule and has no name: each value here has a rule.
 */
export type VariantValues<Lists extends VariantLists> = {
  -readonly [Slot in keyof Lists]: Lists[Slot] extends readonly (infer Value)[]
    ? Known<Value>
    : { -readonly [Axis in keyof Lists[Slot]]: ValueOf<Lists[Slot][Axis]> };
};

type ValueOf<List> = List extends readonly (infer Value)[] ? Known<Value> : never;

/** Nothing for a list without `as const`: its values are any `string`, which would let a typo in. */
type Known<Value> = string extends Value ? never : Value;
