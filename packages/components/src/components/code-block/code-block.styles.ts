import type { VariantProps } from 'tailwind-variants';

import { tv } from '#/utils/tv.js';

/**
 * Text as it is (a payload, a response, a key), in a mono face on a muted panel: a header with
 * a title and actions, the text that scrolls past `maxHeight`, a footer. The radius is a
 * variable a project may set (`--code-block-radius`).
 */
export const codeBlockStyles = tv({
  slots: {
    root: [
      'rounded-(--ui-code-block-r) [--ui-code-block-r:var(--code-block-radius,theme(--radius-md))]',
      'relative flex min-w-0 flex-col overflow-hidden border font-mono text-xs',
    ],
    // Tall enough for a button's focus ring, which the block's rounded clip would cut.
    header:
      'flex min-h-10 items-center justify-between gap-2 border-b border-inherit py-1 ps-3 pe-1.5',
    title: 'min-w-0 truncate font-sans text-sm text-neutral-muted',
    // In the header at its end; straight in the block, over its top end corner.
    actions: [
      'flex shrink-0 items-center gap-1',
      '[[data-slot=code-block]>&]:absolute [[data-slot=code-block]>&]:end-1.5 [[data-slot=code-block]>&]:top-1.5 [[data-slot=code-block]>&]:z-10',
      // The block's own background, so the text scrolling under it doesn't show through.
      '[[data-slot=code-block]>&]:rounded-sm [[data-slot=code-block]>&]:bg-inherit',
    ],
    scroll: 'min-h-0',
    // Room for the actions over the corner when the block has no header.
    content: [
      'm-0 p-3 leading-relaxed',
      '[[data-slot=code-block]:has(>[data-slot=code-block-actions])_&]:pe-12',
    ],
    footer:
      'flex items-center gap-2 border-t border-inherit px-3 py-1.5 font-sans text-sm text-neutral-muted',
  },
  variants: {
    /** `danger` for an error's text (a failed request's response); the others as an Alert's. */
    tone: {
      neutral: { root: 'border-neutral bg-surface-muted text-neutral' },
      primary: { root: 'border-primary bg-primary-subtle text-primary' },
      success: { root: 'border-success bg-success-subtle text-success' },
      warning: { root: 'border-warning bg-warning-subtle text-warning' },
      danger: { root: 'border-danger bg-danger-subtle text-danger' },
      info: { root: 'border-info bg-info-subtle text-info' },
    },
    /** Where the text stops and scrolls: none (all of it), 9, 16 or 24 rem. */
    maxHeight: {
      none: {},
      sm: { scroll: 'max-h-36' },
      md: { scroll: 'max-h-64' },
      lg: { scroll: 'max-h-96' },
    },
    /** Long lines wrap (a payload), or keep their shape and scroll sideways (code). */
    wrap: {
      true: { content: 'break-words whitespace-pre-wrap' },
      false: { content: 'w-max min-w-full whitespace-pre' },
    },
  },
  defaultVariants: {
    tone: 'neutral',
    maxHeight: 'none',
    wrap: true,
  },
});

export type CodeBlockStyles = VariantProps<typeof codeBlockStyles>;
