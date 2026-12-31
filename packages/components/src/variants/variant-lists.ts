/**
 * What a look goes by in every part, each a prop. An app adds an axis of its own by its name in a
 * part's list, and gives it as the prop it is (`density="compact"`).
 */
export type LookAxis = 'variant' | 'tone' | 'size' | 'layout';

/** One part's lists. */
export interface SlotLists {
  readonly variant?: readonly string[];
  readonly tone?: readonly string[];
  readonly size?: readonly string[];
  /** How its parts are laid out, beside its variant: a table's rows as cards, an empty state in a line. */
  readonly layout?: readonly string[];
  /**
   * The value of an axis that is the slot's own look, and so has no rule in the CSS: the size an app
   * calls `md`, say, where a part without a size is that one.
   */
  readonly plain?: Readonly<Record<string, string>>;
  /**
   * An axis of the app's own, `density: ['compact', 'airy']`: a prop, and `data-density` on the
   * element. Its name is lower case, none of those a state is written by (`open`, `side`) and no
   * prop's (`title`), as `checkVariants` says.
   */
  readonly [axis: string]: readonly string[] | Readonly<Record<string, string>> | undefined;
}

/**
 * An app's variants, written once as lists: by the part's `data-slot`, then by axis, and `tone` for
 * every part that has no tones of its own. The types come from them (`VariantValues`), and
 * `checkVariants` holds them to the CSS.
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
 * The look without a variant is the slot's own rule and needs no name. One that has a name anyway, and
 * no rule, is said so: `size: ['sm', 'md'], plain: { size: 'md' }`.
 */
export type VariantValues<Lists extends VariantLists> = {
  -readonly [Slot in keyof Lists]: Lists[Slot] extends readonly (infer Value)[]
    ? Known<Value>
    : { -readonly [Axis in Exclude<keyof Lists[Slot], 'plain'>]: ValueOf<Lists[Slot][Axis]> };
};

type ValueOf<List> = List extends readonly (infer Value)[] ? Known<Value> : never;

/** Nothing for a list without `as const`: its values are any `string`, which would let a typo in. */
type Known<Value> = string extends Value ? never : Value;
