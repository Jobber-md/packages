import { tones } from '#/styles/tone.js';

import type { VariantLists } from './variant-lists.js';

/** A field's heights, beside the one it has without a size. */
const field = ['sm', 'lg', 'xl'] as const;

/**
 * What the kit's theme has a look for, by slot, held to its CSS by `checkVariants`. The look a part
 * has without a value isn't named. An app on the theme extends `Variants` with `ThemeVariants`; one
 * that adds to it spreads these lists into its own.
 */
export const themeVariants = {
  tone: tones,
  'alert-dialog-content': { size: ['sm'] },
  'audio-player': { variant: ['bare'] },
  'autocomplete-input': { size: field },
  avatar: { size: ['sm', 'lg'] },
  badge: { variant: ['solid', 'outline'], size: ['md'] },
  button: { variant: ['solid', 'soft', 'outline', 'ghost', 'link'], size: ['sm', 'lg', 'xl'] },
  calendar: { size: ['sm', 'lg'] },
  card: {
    variant: ['plain'],
    size: ['flush', 'sm', 'lg'],
    layout: ['centered'],
    // The frame is the look without a variant, so its absence has the name and no rule.
    plain: { variant: 'plain' },
  },
  'card-title': { size: ['lg'] },
  carousel: { variant: ['scale'], layout: ['overlay'] },
  // Both have a name: without one it goes by the chart.
  'chart-point-crosshair': { variant: ['line', 'band'] },
  'chip-group': { variant: ['subtle'], tone: ['primary', 'neutral'], size: ['sm'] },
  'combobox-input': { size: field },
  'command-trigger': { variant: ['outline'] },
  'control-skeleton': { size: field },
  'data-list': { size: ['sm', 'lg'], layout: ['horizontal'] },
  'date-input': { size: field },
  'date-picker-group': { size: field },
  'diagram-background': { variant: ['lines', 'none'] },
  'diagram-edge': { variant: ['dashed'], size: ['strong'] },
  'dialog-content': { size: ['sm', 'lg', 'xl', '2xl'] },
  empty: { variant: ['muted'], size: ['page'], layout: ['inline'] },
  field: { layout: ['horizontal', 'responsive'] },
  'icon-tile': { variant: ['soft', 'solid'], size: ['xs', 'sm', 'lg', 'xl'] },
  input: { size: field },
  'input-group': { variant: ['brand'], size: ['sm', 'lg'] },
  'link-overlay-link': { variant: ['row', 'text'] },
  message: { layout: ['end', 'center'] },
  'message-bubble': { tone: ['neutral', 'primary', 'muted'], size: ['sm'] },
  'navigation-menu-link': { variant: ['bar'] },
  'number-input-group': { size: field },
  'password-input': { size: field },
  'phone-input': { size: field },
  'progress-ring': { size: ['sm', 'lg'] },
  radio: { variant: ['tile'] },
  'row-list': { variant: ['divided'] },
  'segmented-control': { size: ['sm', 'lg'] },
  'select-trigger': { size: field },
  sidebar: { variant: ['flush'] },
  'sidebar-inset': { variant: ['inset'] },
  skeleton: { variant: ['brand'] },
  status: { size: ['sm', 'lg'], layout: ['wrap'] },
  'status-indicator': { layout: ['corner'] },
  table: { size: ['sm'], layout: ['cards'] },
  'table-cell': { variant: ['name', 'meta', 'fact', 'check', 'menu'] },
  'table-head': { variant: ['check', 'menu'] },
  tabs: { variant: ['line'], size: ['sm'] },
  'text-link': { variant: ['hover'] },
  'text-skeleton': {
    size: [
      'xs',
      'sm',
      'base',
      'lg',
      'xl',
      '2xl',
      'text-sm',
      'body',
      'heading-3',
      'heading-2',
      'heading-1',
    ],
    // The names of the types a line stands in for, all of them: `sm` is also the line without a size.
    plain: { size: 'sm' },
  },
  'time-input': { size: field },
  'toggle-group': { variant: ['separate'] },
} as const satisfies VariantLists;
