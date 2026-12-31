import type { VariantLists } from '#/variants/variant-lists.js';

/**
 * The app's lists, as the parts read them for the names of its own axes. Empty here: `withVariants`
 * (`@jobber-space/components/next`) puts the app's `variants.ts` in this module's place, for the server
 * and the browser alike. No app imports it.
 */
export const variants: VariantLists = {};
