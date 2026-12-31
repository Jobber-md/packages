/*
 * What the playground's looks are called, by the parts' slots; how they look is in src/look/. A look
 * without a value has no name, and `checkVariants` holds each name here to a rule there
 * (test/variants.test.mjs).
 */
import type { VariantLists, VariantValues } from '@jobber-space/components/variants';

/** A field's heights, beside the one it has without a size. */
const field = ['sm', 'lg', 'xl'] as const;

export const variants = {
  tone: ['neutral', 'primary', 'success', 'warning', 'danger', 'info'],
  'alert-dialog-content': { size: ['sm'] },
  'audio-player': { variant: ['bare'] },
  'autocomplete-input': { size: field },
  avatar: { size: ['sm', 'lg'] },
  // `rounded` is an axis of the playground's own, which `withVariants` (next.config.ts) makes a prop.
  badge: { variant: ['solid', 'outline'], size: ['md'], rounded: ['full'] },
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

declare module '@jobber-space/components/variants' {
  interface Variants extends VariantValues<typeof variants> {}
}

// `tsc --incremental` reads every file again only when a file with a global scope changes: without this
// it keeps the old answers after a change of the list.
declare global {}
