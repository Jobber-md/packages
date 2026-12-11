/** Each axis's values, for the playground's controls. */
export const cardVariants = {
  variant: ['outline', 'plain'],
  size: ['flush', 'sm', 'md', 'lg'],
  align: ['start', 'center'],
  heading: ['md', 'lg'],
} as const;

export type CardVariant = (typeof cardVariants.variant)[number];

export type CardSize = (typeof cardVariants.size)[number];
