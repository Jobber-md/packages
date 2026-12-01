/*
 * Saved preferences on <html>, from ui-sdk: `<Preferences preferences={[…]}>` sets their
 * attributes before the first paint (an inline script on the server, then in the browser).
 * A component's own preference is rendered by the component (`SidebarProvider`); the ones
 * every page needs (the theme, `colorScheme` from `@jobber-space/components/theme`) go in the app's own list
 * at the top of its root layout's `<body>`, from a client module: a preference holds
 * functions, which a server component can't pass as props. Keep the list a module constant:
 * `<Preferences>` applies the attributes again whenever its identity changes.
 */
export { Preferences } from '@ui-sdk/react/preferences';
export type { PreferenceLike } from '@ui-sdk/core';
