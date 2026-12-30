/*
 * This app's own variants, by the parts' slots. Each value has its rule in this app's CSS (src/variants.test.mjs), and a part that isn't here
 * takes none.
 */
import type { VariantLists, VariantValues } from '@jobber-space/components/variants';

export const variants = {
  // None for every part: each that has the red one says so.
  tone: [],
  // `rule` is an axis of this app's own: the line at the slip's edge.
  alert: { tone: ['alarm'], rule: ['double'] },
  'alert-dialog-action': { tone: ['alarm'] },
  'audio-player': { variant: ['strip'] },
  badge: { tone: ['alarm'] },
  button: { variant: ['underlined'], tone: ['alarm'] },
  'dialog-content': { size: ['folio'] },
  field: { layout: ['ledger'] },
  input: { size: ['headline'] },
  'input-group': { variant: ['ledger'] },
  message: { layout: ['reply'] },
  'progress-ring': { size: ['seal'] },
  'status-indicator': { tone: ['alarm'] },
  'table-cell': { variant: ['number'] },
  'table-head': { variant: ['number'] },
  tabs: { variant: ['notes'] },
  'text-link': { variant: ['dotted'] },
  'toggle-group': { variant: ['stamps'] },
} as const satisfies VariantLists;

declare module '@jobber-space/components/variants' {
  interface Variants extends VariantValues<typeof variants> {}
}

// `tsc --incremental` reads every file again only when a file with a global scope changes: without this
// it keeps the old answers after a change of the list.
declare global {}
