import type { SlotVariant } from '#/variants/variant-of.js';

/** Where the message stands, by the app's names: say, one's own at the `end`. */
export type MessageLayout = SlotVariant<'message', 'layout'>;

/** The bubble's look, by the app's names: say, `primary` for one's own. */
export type MessageTone = SlotVariant<'message-bubble', 'tone'>;

/** The text of a bubble, by the app's names. */
export type MessageSize = SlotVariant<'message-bubble', 'size'>;
