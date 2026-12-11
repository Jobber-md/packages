/** Each axis's values, for the playground's controls. */
export const rowListVariants = {
  variant: ['plain', 'divided'],
} as const;

/** Rows on a card's padding (`plain`) or with rules between them, to the edge (`divided`). */
export type RowListVariant = (typeof rowListVariants.variant)[number];
