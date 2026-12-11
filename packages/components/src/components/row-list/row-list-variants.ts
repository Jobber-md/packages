/** Each axis's values, for the playground's controls. */
export const rowListVariants = {
  appearance: ['plain', 'divided'],
} as const;

/** Rows on a card's padding (`plain`) or with rules between them, to the edge (`divided`). */
export type RowListAppearance = (typeof rowListVariants.appearance)[number];
