/*
 * Saved preferences on <html>, from ui-sdk: `<Preferences preferences={[…]}>` sets their
 * attributes before the first paint (an inline script on the server, then in the browser).
 * A component's own preference is rendered by the component (`SidebarProvider`); the ones
 * every page needs (light or dark, `colorScheme` from `@jobber-space/components/color-scheme`) go in the app's own list
 * at the top of its root layout's `<body>`, from a client module: a preference holds
 * functions, which a server component can't pass as props. Keep the list a module constant:
 * `<Preferences>` applies the attributes again whenever its identity changes.
 *
 * An app's own preference is made the same way, without ui-sdk itself: `createPreference`
 * with its values, the attribute it sets on <html> and a storage under a key
 * (`createLocalStorage`, `createSessionStorage`, `createCookieStorage` for one the server
 * reads), and read in a client component with `usePreference(preference)`.
 *
 *   export const density = createPreference({
 *     values: ['comfortable', 'compact'],
 *     defaultValue: 'comfortable',
 *     attribute: 'data-density',
 *     storage: createLocalStorage('density'),
 *   });
 */
export { Preferences, usePreference } from '@ui-sdk/react/preferences';
export {
  createCookieStorage,
  createLocalStorage,
  createPreference,
  createSessionStorage,
} from '@ui-sdk/core';
export type {
  CookieStorageOptions,
  Preference,
  PreferenceLike,
  PreferenceOptions,
  PreferenceStore,
  ValueStorage,
} from '@ui-sdk/core';
