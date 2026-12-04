/*
 * What the leave guard does without React: telling a click that leaves the page for another
 * page of the app from every other click. discard-changes.tsx asks about it.
 */

/**
 * The link this click follows to another page of the app, or `null`: a click with a modifier
 * (a new tab), a link to a new window or a download, another site, this very page (a hash),
 * or a link `stays` keeps inside the form (its own tabs) leaves nothing behind.
 */
export function leavingLink(
  event: MouseEvent,
  stays?: ((to: URL) => boolean) | undefined,
): HTMLAnchorElement | null {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    !(event.target instanceof Element)
  ) {
    return null;
  }

  const anchor = event.target.closest('a[href]');

  if (
    !(anchor instanceof HTMLAnchorElement) ||
    (anchor.target !== '' && anchor.target !== '_self') ||
    anchor.hasAttribute('download')
  ) {
    return null;
  }

  const here = anchor.ownerDocument.location;
  const to = new URL(anchor.href, here.href);

  if (
    to.origin !== here.origin ||
    (to.pathname === here.pathname && to.search === here.search) ||
    stays?.(to)
  ) {
    return null;
  }

  return anchor;
}
