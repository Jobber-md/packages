import type { VariantProps } from 'tailwind-variants';

import { tv } from '#/utils/tv.js';

/* A bubble's frame, which a note of the system doesn't have: its radius and padding. */
const bubbleFrame = [
  'rounded-(--ui-message-bubble-r) [--ui-message-bubble-r:var(--message-bubble-radius,theme(--radius-lg))]',
  'p-(--ui-message-bubble-p) [--ui-message-bubble-p:var(--message-bubble-padding,calc(--spacing(1.5)*var(--density))_calc(--spacing(3)*var(--density)))]',
];

/**
 * A conversation's lines (a call's transcript, a chat): each a message with its sender over
 * it, its bubble and a footer under it, at the start, the end or the middle. The bubble's
 * radius and padding are variables a project may set (`--message-bubble-radius`,
 * `--message-bubble-padding`).
 */
export const messageStyles = tv({
  slots: {
    // Close together; a message that names its sender starts a new run, a little apart.
    list: 'm-0 flex list-none flex-col gap-1 p-0',
    message: [
      'flex max-w-[85%] min-w-0 flex-col gap-0.5',
      '[&:has(>[data-slot=message-header]):not(:first-child)]:mt-2',
    ],
    header: 'px-1 text-xs font-medium text-neutral-muted',
    bubble: [
      'min-w-0 text-start break-words whitespace-pre-wrap text-neutral',
      // A bubble that is a button (a line that plays the recording from its time) or a link.
      'focus-ring [&:is(button,a)]:cursor-pointer [&:is(button,a)]:transition-shadow',
      '[&:is(button,a)]:hover:ring-neutral [&:is(button,a)]:hover:ring-2',
      // The line being played or read now.
      'data-current:ring-primary data-current:ring-2',
    ],
    footer: 'px-1 text-xs text-neutral-muted tabular-nums',
  },
  variants: {
    /** Where the message stands: the other side's at the start, one's own at the end, a note in the middle. */
    align: {
      start: { message: 'items-start self-start' },
      end: { message: 'items-end self-end' },
      center: { message: 'items-center self-center text-center' },
    },
    /**
     * The bubble's look: `neutral` for the other side, `primary` for one's own (the agent),
     * `muted` for a note of the system (the call was transferred), with no bubble around it.
     */
    tone: {
      neutral: { bubble: [bubbleFrame, 'bg-neutral-subtle'] },
      primary: { bubble: [bubbleFrame, 'bg-primary-subtle'] },
      muted: { bubble: 'text-xs text-neutral-muted' },
    },
    /** The text of a bubble: `md` in a page, `sm` in a narrow panel. A note keeps its own. */
    size: {
      sm: {},
      md: {},
    },
  },
  compoundVariants: [
    { tone: ['neutral', 'primary'], size: 'sm', class: { bubble: 'text-sm' } },
    { tone: ['neutral', 'primary'], size: 'md', class: { bubble: 'text-md' } },
  ],
  defaultVariants: {
    align: 'start',
    tone: 'neutral',
    size: 'md',
  },
});

export type MessageStyles = VariantProps<typeof messageStyles>;
