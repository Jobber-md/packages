import type { SlotVariant } from '#/variants/variant-of.js';

/**
 * Where the message stands, by the app's names: at the start in the theme, one's own at the `end`,
 * a note in the `center`.
 */
export type MessageLayout = SlotVariant<'message', 'layout'>;

/**
 * The bubble's look, by the app's names: `neutral` in the theme for the other side, `primary` for
 * one's own, `muted` for a note of the system, with no bubble around it.
 */
export type MessageTone = SlotVariant<'message-bubble', 'tone'>;

/** The text of a bubble, by the app's names: `sm` in the theme for a narrow panel. */
export type MessageSize = SlotVariant<'message-bubble', 'size'>;
