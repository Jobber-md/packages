'use client';

/*
 * An element the browser scrolls, which the keyboard can reach. Safari never makes a scroller a tab
 * stop of its own, and a dialog keeps the Tab key among what has a `tabindex`, so the box writes one
 * while it is needed: it holds more than it shows, and nothing in it takes the focus. Otherwise Tab
 * would stop at a box that scrolls nowhere, or at a form's box before its first field.
 */
import { mergeProps } from '@ui-sdk/react/primitive';
import type { ComponentProps } from 'react';

const focusable =
  'a[href], button, input:not([type="hidden"]), select, textarea, iframe, summary, audio[controls], video[controls], [contenteditable]:not([contenteditable="false"]), [tabindex]';

function holdsFocusable(box: HTMLElement) {
  return [...box.querySelectorAll<HTMLElement>(focusable)].some((element) => {
    const inert = element.closest('[inert]');

    return (
      element.tabIndex >= 0 &&
      !element.matches(':disabled') &&
      // One around the box is a window's over it, and says nothing of what the box holds.
      !(inert && inert !== box && box.contains(inert))
    );
  });
}

/** A ref: keeps the box's `tabindex` while the box is in the page. */
function keepTabStop(box: HTMLDivElement | null) {
  // One the app wrote is the app's.
  if (!box || box.hasAttribute('tabindex')) {
    return undefined;
  }

  const check = () => {
    const scrolls = box.scrollHeight > box.clientHeight || box.scrollWidth > box.clientWidth;

    if (scrolls && !holdsFocusable(box)) {
      box.tabIndex = 0;
    } else if (box.ownerDocument.activeElement === box) {
      // It keeps the focus it has, and takes none by Tab.
      box.tabIndex = -1;
    } else {
      box.removeAttribute('tabindex');
    }
  };

  const sizes = new ResizeObserver(check);

  const watchSizes = () => {
    for (const element of [box, ...box.children]) {
      sizes.observe(element);
    }
  };

  const content = new MutationObserver((records) => {
    if (records.some(({ type, target }) => type === 'childList' && target === box)) {
      watchSizes();
    }

    // What the box writes on itself is no news.
    if (records.some(({ type, target }) => type !== 'attributes' || target !== box)) {
      check();
    }
  });

  watchSizes();
  content.observe(box, {
    childList: true,
    characterData: true,
    subtree: true,
    attributeFilter: ['contenteditable', 'disabled', 'href', 'inert', 'tabindex'],
  });

  return () => {
    sizes.disconnect();
    content.disconnect();
    box.removeAttribute('tabindex');
  };
}

export function ScrollBox(props: ComponentProps<'div'>) {
  return <div {...mergeProps({ ref: keepTabStop }, props)} />;
}
