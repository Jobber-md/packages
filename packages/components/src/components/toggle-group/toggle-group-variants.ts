/*
 * ToggleGroup's axes, apart from toggle-group.tsx: that file is a client module, and a server
 * component (the playground's catalog) gets only a reference from it, not the lists.
 */

/** Each axis's values, for the playground's controls. */
export const toggleGroupVariants = {
  variant: ['segmented', 'separate'],
} as const;

/** `segmented`, one control of segments, or `separate`, a row of toggle buttons. */
export type ToggleGroupVariant = (typeof toggleGroupVariants.variant)[number];
