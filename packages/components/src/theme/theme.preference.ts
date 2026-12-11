import { createColorScheme, createLocalStorage } from '@ui-sdk/core';

/**
 * For two frames nothing animates, so the page doesn't fade colour by colour. An element
 * marked `data-keep-transitions` keeps its own: one that moves as the theme changes (an
 * app's theme choice's indicator), whose transition animates no colour.
 */
function pauseTransitions() {
  const still = document.createElement('style');
  const paused = ':not([data-keep-transitions])';
  still.textContent = `${paused},${paused}::before,${paused}::after{transition:none!important}`;
  document.head.append(still);

  requestAnimationFrame(() => requestAnimationFrame(() => still.remove()));
}

/**
 * The user's choice and the system's scheme: `get()` gives `{ value, system, resolved }`,
 * `set('light' | 'dark' | 'system')` changes and saves it. Before every change, the
 * choice's (this tab or another) or the system's, transitions pause: the colours swap in
 * one frame.
 *
 * The theme, ui-sdk's colour scheme: `data-color-scheme` on <html>, `system`, `light` or
 * `dark`. The theme styles by it (tokens.css, tokens.ts): the dark roles and the `dark:` variant match `dark`, and
 * `system` while the system prefers dark, so CSS follows the system by itself.
 * The app's <Preferences> (@jobber-space/components/preferences) puts the choice on <html> before the first paint
 * and keeps it current, other tabs included (localStorage's `storage` event). No provider:
 * nothing in React re-renders for it, the page below never renders again.
 *
 * Kept in localStorage under `theme`, with the values a theme library
 * (`light`, `dark`, `system`) writes there too, so the choices saved before survive. Not a cookie: a cookie storage reads
 * `document.cookie` for its first render in the browser while the static shell was
 * rendered with the default, and the server reads no cookie for a static shell anyway.
 */
export const colorScheme = createColorScheme({
  storage: createLocalStorage('theme'),
  global: true,
  onValueChange: pauseTransitions,
  onSystemValueChange: pauseTransitions,
});
