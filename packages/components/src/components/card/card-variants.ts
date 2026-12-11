/** Each axis's values, for the playground's controls. */
export const cardVariants = {
  appearance: ['outline', 'plain'],
  size: ['flush', 'sm', 'md', 'lg'],
  align: ['start', 'center'],
  heading: ['md', 'lg'],
} as const;

export type CardAppearance = (typeof cardVariants.appearance)[number];

export type CardSize = (typeof cardVariants.size)[number];
