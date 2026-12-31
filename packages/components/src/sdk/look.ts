import { variants } from '@jobber-space/components/app-variants';

import type { VariantLists } from '#/variants/variant-lists.js';
import type { Look } from '#/variants/variant-of.js';

import type { Given } from './loose.js';
import { warnOfUnknownAxis } from './unknown-axis.js';

// The bundler's, written out: the kit has no types of Node's.
declare const process: { env: { NODE_ENV?: string } } | undefined;

/** What the axes are on the element, each written by its name, which is the app's. */
export type LookAttributes = Record<`data-${string}`, Given<string>>;

/** The names of the app's axes, which its types can't give a page that runs. */
interface Axes {
  /** Those of every part, by a list beside the parts (`tone`). */
  every: readonly string[];
  /** Those of one part and of every part, by the slots that have lists of their own. */
  bySlot: ReadonlyMap<string, readonly string[]>;
  /** All there are, whatever the part. */
  all: readonly string[];
}

function axesOf(lists: VariantLists): Axes {
  const entries = Object.entries(lists);
  const every = entries.flatMap(([name, list]) => (Array.isArray(list) ? [name] : []));
  const bySlot = new Map(
    entries.flatMap(([slot, list]) =>
      Array.isArray(list) ? [] : [[slot, [...new Set([...every, ...Object.keys(list)])]]],
    ),
  );

  return { every, bySlot, all: [...new Set([...every, ...[...bySlot.values()].flat()])] };
}

const axes = axesOf(variants);

/**
 * A part's look apart from its other props, still as props: for a part that hands it to another one, as
 * a DatePicker does to its box. The axes are those the app names for the slot and for every part, so
 * that one part's axis is never another's prop.
 */
export function splitLook<Slot extends string, Props extends object>(
  slot: Slot,
  props: Props,
): [look: Look<Slot>, rest: Props] {
  const look: Record<string, unknown> = {};
  const rest = { ...props } as Record<string, unknown>;

  for (const axis of axes.bySlot.get(slot) ?? axes.every) {
    look[axis] = rest[axis];
    delete rest[axis];
  }

  if (
    axes.all.length === 0 &&
    typeof process !== 'undefined' &&
    process.env.NODE_ENV !== 'production'
  ) {
    warnOfUnknownAxis(slot, rest);
  }

  return [look as Look<Slot>, rest as Props];
}

/**
 * A part's look, as the attributes the app's CSS goes by (`data-rounded` of
 * `badge: { rounded: ['full'] }`), and its other props.
 *
 * An axis it isn't given is written as `undefined`, and so is one that is another part's: drawn as
 * another part's element (`<Button variant="solid" render={<Badge />}>`), the part would keep that one's
 * look otherwise.
 */
export function takeLook<Props extends object>(
  slot: string,
  props: Props,
): [look: LookAttributes, rest: Props] {
  const [given, rest] = splitLook(slot, props);
  const values: Readonly<Record<string, Given<string>>> = given;

  return [Object.fromEntries(axes.all.map((axis) => [`data-${axis}`, values[axis]])), rest];
}

/** A part's props with its look in them as attributes (`takeLook`), for the part to spread. */
export function withLook<Props extends object>(slot: string, props: Props): Props & LookAttributes {
  const [look, rest] = takeLook(slot, props);

  return { ...rest, ...look };
}
