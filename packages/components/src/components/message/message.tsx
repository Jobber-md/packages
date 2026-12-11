import { mergeProps, renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import type { JSX } from 'react';

import type { Loose } from '#/sdk/loose.js';

import type { MessageAlign, MessageSize, MessageTone } from './message-variants.js';

/** A part's props: its element's, `render`, each also taking an explicit `undefined`. */
type MessagePartProps<Tag extends keyof JSX.IntrinsicElements> = Loose<PartProps<Tag>>;

export type MessageProps = MessagePartProps<'div'> & {
  /** Where the message stands: `start` (the default), `end` or `center`. */
  align?: MessageAlign | undefined;
};

/**
 * A conversation, line by line: a call's transcript, a chat, the replies of a test run. The
 * list around the messages is the app's, as it needs it (an `<ol>`, a scrolling column): a
 * Message is a `<div>`, `render={<li />}` in a list. No hooks, so server components render it.
 *
 * ```tsx
 * <ol aria-label="Transcript" className="flex flex-col gap-1">
 *   <Message render={<li />}>
 *     <MessageHeader>Agent</MessageHeader>
 *     <MessageBubble tone="primary">Good morning, how can I help?</MessageBubble>
 *   </Message>
 *   <Message align="end" render={<li />}>
 *     <MessageHeader>Ana</MessageHeader>
 *     <MessageBubble>Is it still on Tuesday?</MessageBubble>
 *     <MessageFooter>0:06</MessageFooter>
 *   </Message>
 *   <Message align="center" render={<li />}>
 *     <MessageBubble tone="muted">The call was transferred.</MessageBubble>
 *   </Message>
 * </ol>
 * ```
 *
 * The other side's messages stand at the start, one's own at the end (`align="end"`), a note
 * of the system in the middle; in a column (`flex flex-col`) they take their side. Consecutive
 * lines of one sender sit close, its name only over the first (a message with a MessageHeader
 * starts a new run, a little apart). A line that does something is its bubble as a button,
 * its text naming it, the one playing now `current`:
 *
 * ```tsx
 * <MessageBubble current={playing} render={(props) => <button type="button" {...props} onClick={…} />}>
 * ```
 *
 * A conversation that grows while it is read (a chat, a run) takes `aria-live="polite"` on
 * its list.
 */
export function Message({ align = 'start', render, ...props }: MessageProps) {
  return renderElement(
    'div',
    mergeProps({ 'data-slot': 'message', 'data-align': align }, props),
    render,
  );
}

/** Who says it, over the first message of their run. */
export function MessageHeader({ render, ...props }: MessagePartProps<'div'>) {
  return renderElement('div', mergeProps({ 'data-slot': 'message-header' }, props), render);
}

export type MessageBubbleProps = MessagePartProps<'div'> & {
  /** `neutral` (the default) for the other side, `primary` for one's own, `muted` for a note. */
  tone?: MessageTone | undefined;
  /** The text: `md` (the default) in a page, `sm` in a narrow panel. */
  size?: MessageSize | undefined;
  /** The line being played or read now: ringed, and `aria-current` for a screen reader. */
  current?: boolean | undefined;
};

/**
 * What is said. `tone`: `neutral` (the other side), `primary` (one's own), `muted` (a note);
 * `size`: `md`, or `sm` in a narrow panel. A `render` that is a button makes it the line's action.
 */
export function MessageBubble({
  tone = 'neutral',
  size = 'md',
  current,
  render,
  ...props
}: MessageBubbleProps) {
  return renderElement(
    'div',
    mergeProps(
      {
        'data-slot': 'message-bubble',
        'data-tone': tone,
        'data-size': size,
        'data-current': current ? '' : undefined,
        'aria-current': current ? 'true' : undefined,
      },
      props,
    ),
    render,
  );
}

/** Under the bubble: when it was said, whether it was read. */
export function MessageFooter({ render, ...props }: MessagePartProps<'div'>) {
  return renderElement('div', mergeProps({ 'data-slot': 'message-footer' }, props), render);
}
