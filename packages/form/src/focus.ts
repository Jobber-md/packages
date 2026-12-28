/** On the screen, not in a panel kept hidden (a step's, a tab's). Where the DOM can't say, it is. */
function isVisible(element: HTMLElement) {
  return 'checkVisibility' in element ? element.checkVisibility() : true;
}

/**
 * Takes the person to the first wrong control on the screen in `root`. A field's control carries
 * `aria-invalid` (ui-sdk sets it from the Field's `invalid`); a button standing for a field
 * (the audience's) can't, and marks itself `data-invalid`; a radio group carries it on the
 * group, which takes no focus: then its radio in the tab order.
 */
export function focusFirstInvalid(root: ParentNode = document) {
  const invalid = [
    ...root.querySelectorAll<HTMLElement>('[aria-invalid="true"], button[data-invalid]'),
  ].find(isVisible);

  if (!invalid || invalid.tabIndex >= 0) {
    invalid?.focus();

    return;
  }

  invalid.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
}

/**
 * The same on the next frame, for a page's own "Save" over several forms: their errors
 * render first, then the first of them on the page takes the focus.
 */
export function focusFirstInvalidField() {
  requestAnimationFrame(() => focusFirstInvalid());
}
