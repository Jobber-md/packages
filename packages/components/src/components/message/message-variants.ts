/*
 * Message's axes, apart from message.tsx, so the playground reads the lists from a module with
 * nothing else in it.
 */

import type { VariantOf } from '#/variants/variant-of.js';

/** Each axis's values, for the playground's controls. */
export const messageVariants = {
  align: ['start', 'end', 'center'],
  tone: ['neutral', 'primary', 'muted'],
  size: ['sm', 'md'],
} as const;

/** Where the message stands: the other side's at the start, one's own at the end, a note in the middle. */
export type MessageAlign = VariantOf<'message', 'align', (typeof messageVariants.align)[number]>;

/**
 * The bubble's look: `neutral` for the other side, `primary` for one's own (the agent), `muted`
 * for a note of the system (the call was transferred), with no bubble around it.
 */
export type MessageTone = VariantOf<'message', 'tone', (typeof messageVariants.tone)[number]>;

/** The text of a bubble: `md` in a page, `sm` in a narrow panel. A note keeps its own. */
export type MessageSize = VariantOf<'message', 'size', (typeof messageVariants.size)[number]>;
