import type { ThemeExtensions } from '#/theme/extensions.js';

/** The kit's values of a prop, and the ones an app added under a key of `ThemeExtensions`. */
export type Extended<Kit extends string, Key extends string> =
  | Kit
  | (ThemeExtensions extends Record<Key, infer Own extends string> ? Own : never);
