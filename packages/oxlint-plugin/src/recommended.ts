/**
 * Every rule of the plugin, as errors: spread into an oxlint config's `rules`, beside the
 * plugin in its `jsPlugins`.
 *
 *   import recommended from '@jobber-space/oxlint-plugin/recommended';
 *
 *   export default defineConfig({
 *     jsPlugins: ['@jobber-space/oxlint-plugin'],
 *     rules: { ...recommended },
 *   });
 */
const recommended = {
  // Colours only through the theme's semantic tokens.
  'jobber-space/no-arbitrary-color': 'error',
  // A length the scale has is written from it: max-w-270, not max-w-[67.5rem].
  'jobber-space/no-arbitrary-scale-value': 'error',
  // A blank line after 'use client' and 'use server'.
  'jobber-space/blank-line-after-directive': 'error',
  // Class names are joined with cn(), never with a template string or +.
  'jobber-space/no-class-concatenation': 'error',
  // A Progress or a Meter has a name: a screen reader hears only its value otherwise.
  'jobber-space/gauge-name': 'error',
  // A tooltip trigger that can be disabled stays focusable, or its tooltip never shows.
  'jobber-space/focusable-disabled-trigger': 'error',
  // Card's parts in a Card, Empty's in an Empty, and no Card only to frame an Empty.
  'jobber-space/no-mixed-parts': 'error',
  // An icon takes no size-3, size-3.5 or size-4: its part sizes it, or a size-icon-* token.
  'jobber-space/icon-size-token': 'error',
  // A Card's padding and gap come from its `size`, never from p-* or gap-* by hand.
  'jobber-space/card-size': 'error',
  // A Button with only an icon has an aria-label, and one with text has none.
  'jobber-space/button-name': 'error',
  // Types are exported apart from values: `export type { X }` beside `export { y }`.
  'jobber-space/separate-type-exports': 'error',
} as const;

export default recommended;
