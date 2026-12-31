import { variants } from '@jobber-space/components/app-variants';

import type { VariantLists } from '#/variants/variant-lists.js';
import type { Look } from '#/variants/variant-of.js';

import type { Given } from './loose.js';
import { warnOfUnknownAxis } from './unknown-axis.js';

// The bundler's, written out: the kit has no types of Node's.
declare const process: { env: { NODE_ENV?: string } } | undefined;

/** The axes every part may be given, whatever its slot: the values are the app's, checked by `Look`. */
type LookProps = { [Axis in keyof Look<string>]?: Given<string> };

/**
 * What the axes are on the element, each written by its name. The app's own are there too, which no
 * type of the kit's can name.
 */
export interface LookAttributes {
  'data-variant': Given<string>;
  'data-tone': Given<string>;
  'data-size': Given<string>;
  'data-layout': Given<string>;
}

/** What a part's lists have beside the axes of the app's own. */
const common: ReadonlySet<string> = new Set(['variant', 'tone', 'size', 'layout', 'plain']);

function ownAxes(lists: VariantLists): Map<string, readonly string[]> {
  return new Map(
    Object.entries(lists).map(([slot, axes]) => [
      slot,
      Array.isArray(axes) ? [] : Object.keys(axes).filter((axis) => !common.has(axis)),
    ]),
  );
}

/** The app's own axes by slot: the names alone, which its types can't give a page that runs. */
const own = ownAxes(variants);

/**
 * A part's look, as the attributes the app's CSS goes by, and its other props: `variant`, `tone`,
 * `size`, `layout`, and the axes the app names itself for the slot (`rounded` of
 * `badge: { rounded: ['full'] }`). By slot, so that one part's axis is never another's prop.
 *
 * An axis it isn't given is written as `undefined`: drawn as another part's element
 * (`<Button variant="solid" render={<Badge />}>`), the part would keep that one's look otherwise.
 */
export function takeLook<Props extends LookProps>(
  slot: string,
  { variant, tone, size, layout, ...props }: Props,
): [look: LookAttributes, rest: Omit<Props, keyof LookProps>] {
  const look: LookAttributes & Record<string, unknown> = {
    'data-variant': variant,
    'data-tone': tone,
    'data-size': size,
    'data-layout': layout,
  };
  const rest: Record<string, unknown> = props;

  for (const axis of own.get(slot) ?? []) {
    look[`data-${axis}`] = rest[axis];
    delete rest[axis];
  }

  if (own.size === 0 && typeof process !== 'undefined' && process.env.NODE_ENV !== 'production') {
    warnOfUnknownAxis(slot, props);
  }

  return [look, props];
}

/** A part's props with its look in them as attributes (`takeLook`), for the part to spread. */
export function withLook<Props extends LookProps>(
  slot: string,
  props: Props,
): Omit<Props, keyof LookProps> & LookAttributes {
  const [look, rest] = takeLook(slot, props);

  return { ...rest, ...look };
}
