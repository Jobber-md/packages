/** Each axis's values, for the playground's controls. */
export const emptyVariants = {
  size: ['section', 'page'],
  layout: ['centered', 'inline'],
  appearance: ['plain', 'muted'],
} as const;

export type EmptySize = (typeof emptyVariants.size)[number];

export type EmptyLayout = (typeof emptyVariants.layout)[number];

export type EmptyAppearance = (typeof emptyVariants.appearance)[number];
