import { keepFocus } from '@ui-sdk/core';

/*
 * Where the focus goes as a step changes. ui-sdk's stepper leaves it where it was, and that is
 * often gone with the step: the field Enter was pressed in, a Next that isn't on the last step.
 * The focus then falls to the page: nothing of the new step has it until the next Tab, and a screen
 * reader isn't told that a step opened. Checked on ui-sdk 0.1.0-beta.26: goes once its stepper does
 * this (vercel-labs/ui#2606).
 */

const panels = '[data-slot="stepper-panel"]:not([hidden])';

/** The panel on the screen, not one of a stepper inside a step. */
function panelOf(root: HTMLElement) {
  return [...root.querySelectorAll<HTMLElement>(panels)].find(
    (panel) => panel.closest('[data-slot="stepper"]') === root,
  );
}

/** Whether an element left the page, or is in a panel hidden now, so it can't hold the focus. */
function isGone(element: Element) {
  return !element.isConnected || element.closest('[hidden]') !== null;
}

/**
 * Moves the focus to the new step's panel, named by the step's title, when the change of the step
 * took away what had it. Focus that still has its place, or was given another (an `autoFocus`
 * field, the form's first wrong one), stays there. Returns what stops it.
 */
export function followSteps(root: HTMLElement) {
  let panel = panelOf(root);
  /** What had the focus last inside the stepper, unless the person took it away. */
  let focused: Element | null = null;

  const onFocusIn = (event: FocusEvent) => {
    focused = event.target instanceof Element ? event.target : null;
  };

  const onFocusOut = () => {
    // Some browsers say so as they remove the element, others don't: a moment later it is known.
    queueMicrotask(() => {
      if (focused && !isGone(focused) && root.ownerDocument.activeElement !== focused) {
        focused = null;
      }
    });
  };

  // The DOM says which step is open, whoever changed it: a press, a controller, the app's `value`.
  const observer = new MutationObserver(() => {
    const next = panelOf(root);

    if (next === panel) {
      return;
    }

    panel = next;

    // Asked again after the render: a button may go a moment after its step.
    keepFocus(() => {
      if (!focused || !isGone(focused)) {
        return undefined;
      }

      // Hidden, it is still the active element until the browser draws the page.
      if (focused === root.ownerDocument.activeElement && focused instanceof HTMLElement) {
        focused.blur();
      }

      return panel;
    });
  });

  root.addEventListener('focusin', onFocusIn);
  root.addEventListener('focusout', onFocusOut);
  observer.observe(root, { subtree: true, childList: true, attributeFilter: ['hidden'] });

  return () => {
    root.removeEventListener('focusin', onFocusIn);
    root.removeEventListener('focusout', onFocusOut);
    observer.disconnect();
  };
}
