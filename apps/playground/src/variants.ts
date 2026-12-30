/*
 * The kit theme's variants and the playground's own beside them, by the parts' slots; the rules of its
 * own are in src/app/variants.css.
 */
import { themeVariants } from '@jobber-space/components/variants';
import type { VariantLists, VariantValues } from '@jobber-space/components/variants';

export const variants = {
  ...themeVariants,
  tone: [...themeVariants.tone, 'premium'],
  avatar: { size: [...themeVariants.avatar.size, '2xl'] },
  button: { ...themeVariants.button, size: [...themeVariants.button.size, 'xs', '2xl'] },
  'chip-group': {
    ...themeVariants['chip-group'],
    size: [...themeVariants['chip-group'].size, '2xl'],
  },
  'dialog-content': { size: [...themeVariants['dialog-content'].size, 'xs'] },
  'icon-tile': { ...themeVariants['icon-tile'], size: [...themeVariants['icon-tile'].size, '2xl'] },
  input: { size: [...themeVariants.input.size, '2xl'] },
  'segmented-control': { size: [...themeVariants['segmented-control'].size, '2xl'] },
  table: { ...themeVariants.table, size: [...themeVariants.table.size, 'xs'] },
  tabs: { ...themeVariants.tabs, size: [...themeVariants.tabs.size, '2xl'] },
} as const satisfies VariantLists;

declare module '@jobber-space/components/variants' {
  interface Variants extends VariantValues<typeof variants> {}
}

// `tsc --incremental` reads every file again only when a file with a global scope changes: without this
// it keeps the old answers after a change of the list.
declare global {}
