'use client';

import { XIcon } from 'lucide-react';

import { Button } from '#/components/button/button.js';
import type { ButtonProps } from '#/components/button/button.js';
import { Tooltip, TooltipContent, TooltipTrigger } from '#/components/tooltip/tooltip.js';

type CloseArgs = Parameters<NonNullable<ButtonProps['onClick']>>;

export type AlertCloseProps = Omit<ButtonProps, 'aria-label' | 'children'> & {
  /** What the cross is called, in its tooltip too; "Dismiss" by default. */
  'aria-label'?: string;
};

/**
 * The cross that hides an Alert, last in its AlertActions: a small ghost icon Button with its name in
 * a tooltip. `onClick` hides the alert (and remembers it, if it should stay hidden): the cross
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
  size,
  ...props
}: AlertCloseProps) {
  function close(event: CloseArgs[0], details: CloseArgs[1]) {
    const button = event.currentTarget;
    const alert = button.closest('[data-slot="alert"]');
    const next = alert ? nextTabStop(alert) : null;

    const result = onClick?.(event, details);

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
        render={
          <Button
            variant="ghost"
            tone="neutral"
            {...props}
            size={size ?? 'sm'}
            aria-label={name}
            onClick={close}
          />
        }
      >
        <XIcon aria-hidden />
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
