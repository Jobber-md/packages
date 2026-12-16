/*
 * The families of components that take a size of an app's own, for `sizes` of `defineTheme`: what a
 * size sets, under which private variables (`--ui-<prefix>-<property>`), and on which elements.
 * test/app-theme.test.mjs holds the properties and the kit's CSS the same, and the families and the
 * `…Size` keys of `ThemeExtensions`.
 */

interface SizeFamily {
  /** The private variables' name: `--ui-<prefix>-height`. */
  prefix: string;
  /** What a size of it sets; one left out is the middle size's. */
  properties: readonly string[];
  /** The kit's own sizes, set by `components` (`button-height-md`). */
  kit: readonly string[];
  /** The parts that read the size, where it is written on an element around them. */
  within?: { root: string; part: string };
}

const type = ['font-size', 'line-height'] as const;

const control = ['height', 'padding', 'gap', ...type, 'icon-size'] as const;

export const sizeFamilies = {
  button: { prefix: 'button', properties: control, kit: ['sm', 'md', 'lg', 'xl'] },
  input: { prefix: 'input', properties: ['height'], kit: ['sm', 'md', 'lg', 'xl'] },
  badge: { prefix: 'badge', properties: control, kit: ['sm', 'md'] },
  card: { prefix: 'card', properties: ['padding', 'gap'], kit: ['sm', 'md', 'lg', 'flush'] },
  chip: {
    prefix: 'chip',
    properties: control,
    kit: ['sm', 'md'],
    within: { root: 'chip-group', part: 'chip' },
  },
  tabs: { prefix: 'tabs-tab', properties: control, kit: ['sm', 'md'] },
  segmentedControl: {
    prefix: 'segmented-control-item',
    properties: control,
    kit: ['sm', 'md', 'lg'],
    within: { root: 'segmented-control', part: 'segmented-control-item' },
  },
  dialog: { prefix: 'dialog', properties: ['width'], kit: ['sm', 'md', 'lg', 'xl', '2xl'] },
  table: {
    prefix: 'table',
    properties: [...type, 'row-height', 'head-height', 'cell-padding-block'],
    kit: ['sm', 'md'],
  },
  dataList: {
    prefix: 'data-list',
    properties: ['gap', 'item-gap', ...type],
    kit: ['sm', 'md', 'lg'],
  },
  avatar: { prefix: 'avatar', properties: ['size', ...type], kit: ['sm', 'md', 'lg'] },
  calendar: { prefix: 'calendar', properties: ['day-size'], kit: ['sm', 'md', 'lg'] },
  iconTile: {
    prefix: 'icon-tile',
    properties: ['size', 'icon-size'],
    kit: ['xs', 'sm', 'md', 'lg', 'xl'],
  },
  progressRing: { prefix: 'progress-ring', properties: ['size'], kit: ['sm', 'md', 'lg'] },
  status: {
    prefix: 'status',
    properties: ['gap', ...type, 'indicator-size'],
    kit: ['sm', 'md', 'lg'],
  },
} as const satisfies Record<string, SizeFamily>;

/** A family whose components take sizes of an app's own. */
export type SizeFamilyName = keyof typeof sizeFamilies;

/** What a size of a family sets: `height`, `padding` … */
export type SizeProperty<Name extends SizeFamilyName> =
  (typeof sizeFamilies)[Name]['properties'][number];

/** The family by its name in a config, or undefined for another word. */
export function sizeFamily(name: string): SizeFamily | undefined {
  return Object.hasOwn(sizeFamilies, name) ? sizeFamilies[name as SizeFamilyName] : undefined;
}
