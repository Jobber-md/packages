import { createLocalStorage, createPreference } from '@ui-sdk/core';

/*
 * What the sidebar saves, and the widths it reads it at: the preference on <html>
 * (sidebarPreference) and what it means at a width (sidebarCollapsed, sidebarNextValue).
 * The sidebar's primitive (sidebar.primitive.ts) follows it.
 */

/**
 * The sidebar open or closed: `data-sidebar` on <html>, which the
 * app's CSS goes by, kept in localStorage and shared between tabs.
 *
 * `auto` (nothing chosen) is the width's own: the labels from 64rem, the icon strip on a
 * tablet below it, where an open sidebar took a third of a 768px screen and the lists' filters
 * shrank to "All s…". `open` and
 * `closed` are a choice that differs from it, and win at every width: the trigger keeps
 * only that (sidebarNextValue), so expanding on a tablet stays expanded there, and closing it
 * again goes back to `auto`.
 *
 * In a two-part menu (`collapsible="pages"`) the same three say whether the column of pages shows:
 * `auto` hides it below 64rem, and required.css goes by it.
 *
 * Not a cookie: a cookie storage reads `document.cookie` for its first render in the browser
 * while the static shell was rendered with the default, so the shell would hydrate with a
 * mismatch (aria-expanded, the tooltips). Here both render the desktop's open sidebar, the
 * script of SidebarProvider's <Preferences> puts the saved value on <html> before the first
 * paint, and the readers catch up right after hydration.
 */
export const sidebarPreference = createPreference({
  values: ['auto', 'open', 'closed'],
  defaultValue: 'auto',
  attribute: 'data-sidebar',
  global: true,
  storage: createLocalStorage('sidebar-preference'),
});

export type SidebarPreferenceValue = 'auto' | 'open' | 'closed';

/** The phone: the drawer instead of the sidebar (`md`). */
export const MOBILE_QUERY = '(width < 48rem)';

/** A tablet and up to `lg`: `auto` is the icon strip there (the app's CSS has the same width). */
export const TABLET_QUERY = '(width < 64rem)';

/**
 * The icon strip shows, or a two-part menu's column of pages is hidden: the preference at this width, never on a phone, nor on a sidebar that
 * doesn't collapse (`fixed`, SidebarProvider's `collapsible="none"`).
 */
export function sidebarCollapsed(
  value: SidebarPreferenceValue,
  width: { mobile: boolean; tablet: boolean; fixed?: boolean | undefined },
) {
  if (width.mobile || width.fixed) {
    return false;
  }

  return value === 'closed' || (value === 'auto' && width.tablet);
}

/** What the trigger saves to fold or unfold it: `auto` when that is the width's own state. */
export function sidebarNextValue(
  collapse: boolean,
  width: { tablet: boolean },
): SidebarPreferenceValue {
  if (collapse === width.tablet) {
    return 'auto';
  }

  return collapse ? 'closed' : 'open';
}
