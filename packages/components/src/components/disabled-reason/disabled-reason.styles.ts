import { tv } from '#/utils/tv.js';

/*
 * An action that can't run now and says why. A button keeps its look, faded, and
 * still takes the pointer and the focus, so its tooltip opens; the reason's tooltip
 * is wider than a label's, as it is a sentence. In a menu the reason is the item's
 * second line, small and muted: a tooltip over a menu would cover the next items and
 * never opens on a touch screen.
 */
export const disabledReasonStyles = tv({
  slots: {
    // ui-sdk's `focusableWhenDisabled` sets aria-disabled, not `disabled`; the kit's
    // buttons drop the pointer on `data-disabled`, which would keep the tooltip shut.
    trigger: 'data-disabled:pointer-events-auto data-disabled:cursor-not-allowed',
    popup: 'max-w-72 text-pretty',
    // A line of its own under the item's label, past its icon (size-icon-md + gap-3); the
    // item stops at 18rem (menu.styles.ts), so a long reason wraps instead of widening it.
    text: 'basis-full ps-[calc(var(--size-icon-md)+0.75rem)] text-xs font-normal text-pretty text-neutral-muted',
  },
});
