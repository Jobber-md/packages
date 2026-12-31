/*
 * Tab kept inside a popup that asks for it (a tour's step), with the page around it still in use: no
 * `inert`, so a press on the page moves the focus out as anywhere. Only where Tab would leave does it
 * go round; between, the browser moves it.
 */

const focusable =
  'a[href], area[href], button, input:not([type="hidden"]), select, textarea, iframe, summary, audio[controls], video[controls], [contenteditable]:not([contenteditable="false"]), [tabindex]';

function stopsIn(root: HTMLElement): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(focusable)].filter(
    (element) =>
      element.tabIndex >= 0 &&
      !element.matches(':disabled') &&
      element.closest('[inert]') === null &&
      element.getClientRects().length > 0 &&
      getComputedStyle(element).visibility !== 'hidden',
  );
}

/** A key pressed in `root`: Tab from its last stop goes to its first, and Shift+Tab the other way. */
export function trapTab(event: KeyboardEvent, root: HTMLElement) {
  if (event.key !== 'Tab' || event.defaultPrevented) {
    return;
  }

  const stops = stopsIn(root);
  const active = root.ownerDocument.activeElement;
  const back = event.shiftKey;
  const edge = back ? stops[0] : stops.at(-1);

  if (edge && active !== edge && !(back && active === root)) {
    return;
  }

  event.preventDefault();
  ((back ? stops.at(-1) : stops[0]) ?? root).focus({ preventScroll: true });
}
