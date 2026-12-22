'use client';

import type { MouseEvent, ReactNode } from 'react';

import { ButtonPart } from '#/components/button/button-part.js';
import type { ButtonPartProps } from '#/components/button/button-part.js';
import { Tooltip, TooltipContent, TooltipTrigger } from '#/components/tooltip/tooltip.js';

export type AlertCloseProps = Omit<ButtonPartProps, 'aria-label' | 'children'> & {
  /** What the cross is called, in its tooltip too; "Dismiss" by default. */
  'aria-label'?: string | undefined;
  /** An icon of one's own in place of the cross. */
  children?: ReactNode;
};

/**
 * The cross that hides an Alert, last in its AlertActions, with its name in a tooltip. It waits for
 * a promise as a Button does, under a slot of its own, `alert-close`: its look is CSS (alert.css),
 * the cross too, on an empty `alert-close-icon`. `onClick` hides the alert (and remembers it, if it should stay hidden): the cross
 * only gives the button. Once the alert is gone, focus goes on to the next tab stop after it,
 * unless `onClick` has put it somewhere already, so the keyboard doesn't fall back to the top
 * of the page.
 *
 *   <Alert tone="info">
 *     <LightbulbIcon aria-hidden />
 *     <AlertBody><p>…</p></AlertBody>
 *     <AlertActions>
 *       <AlertClose aria-label="Dismiss" onClick={dismiss} />
 *     </AlertActions>
 *   </Alert>
 */
export function AlertClose({
  'aria-label': name = 'Dismiss',
  onClick,
  children,
  ...props
}: AlertCloseProps) {
  function close(event: MouseEvent<HTMLButtonElement>) {
    const button = event.currentTarget;
    const alert = button.closest('[data-slot="alert"]');
    const next = alert ? nextTabStop(alert) : null;

    const result = onClick?.(event);

    // A frame later the alert has gone (or it hasn't, while a promise of onClick is pending).
    requestAnimationFrame(() => {
      const active = button.ownerDocument.activeElement;

      if (button.isConnected || (active && active !== button.ownerDocument.body)) {
        return;
      }

      next?.focus({ preventScroll: true });
    });

    return result;
  }

  return (
    <Tooltip type="label">
      <TooltipTrigger
        render={<ButtonPart {...props} slot="alert-close" aria-label={name} onClick={close} />}
      >
        {children ?? <span data-slot="alert-close-icon" aria-hidden />}
      </TooltipTrigger>
      <TooltipContent>{name}</TooltipContent>
    </Tooltip>
  );
}

const tabStops =
  'a[href],button:not(:disabled),input:not([type="hidden"]):not(:disabled),select:not(:disabled),' +
  'textarea:not(:disabled),summary,[contenteditable]:not([contenteditable="false"]),[tabindex]';

/** The first tab stop after `node` in document order, outside it. */
function nextTabStop(node: Element): HTMLElement | null {
  for (const candidate of node.ownerDocument.querySelectorAll<HTMLElement>(tabStops)) {
    const after = node.compareDocumentPosition(candidate) & Node.DOCUMENT_POSITION_FOLLOWING;

    if (!after || node.contains(candidate)) {
      continue;
    }

    if (candidate.tabIndex < 0 || candidate.closest('[inert]') || !candidate.checkVisibility()) {
      continue;
    }

    return candidate;
  }

  return null;
}
