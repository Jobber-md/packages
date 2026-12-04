// The lite build never merges classes itself: conflicts are resolved once, by
// our theme-aware `cn` (see cn.ts), so there is a single merge engine.
export { tv } from 'tailwind-variants/lite';
export type { VariantProps } from 'tailwind-variants/lite';
