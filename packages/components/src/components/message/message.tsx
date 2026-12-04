import { mergeProps, renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import type { JSX } from 'react';

import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { messageStyles } from './message.styles.js';

const styles = messageStyles();

/** A part's props: its element's, `render`, each also taking an explicit `undefined`. */
type MessagePartProps<Tag extends keyof JSX.IntrinsicElements> = Loose<PartProps<Tag>>;

/**
 * A conversation, line by line: a call's transcript, a chat, the replies of a test run. An
 * ordered list, its messages in the order they were said. No hooks, so server components
 * render it.
 *
 * ```tsx
 * <MessageList aria-label="Transcript">
 *   <Message>
 *     <MessageHeader>Agent</MessageHeader>
 *     <MessageBubble tone="primary">Good morning, this is the clinic.</MessageBubble>
 *   </Message>
 *   <Message align="end">
 *     <MessageHeader>Ana</MessageHeader>
 *     <MessageBubble>Is it still on Tuesday?</MessageBubble>
 *     <MessageFooter>0:06</MessageFooter>
 *   </Message>
 *   <Message align="center">
 *     <MessageBubble tone="muted">The call was transferred.</MessageBubble>
 *   </Message>
 * </MessageList>
 * ```
 *
 * The other side's messages stand at the start, one's own at the end (`align="end"`), a note
 * of the system in the middle. Consecutive lines of one sender sit close, its name only over
 * the first (a message with a MessageHeader starts a new run, a little apart). A line that
 * does something is its bubble as a button, its text naming it, the one playing now `current`:
 *
 * ```tsx
 * <MessageBubble current={playing} render={(props) => <button type="button" {...props} onClick={…} />}>
 * ```
 *
 * A conversation that grows while it is read (a chat, a run) takes `aria-live="polite"` on
 * the list.
 */
export function MessageList({ className, render, ...props }: MessagePartProps<'ol'>) {
  return renderElement(
    'ol',
    mergeProps({ 'data-slot': 'message-list' }, props, {
      className: mergeClass(styles.list(), className),
    }),
    render,
  );
}

export type MessageProps = MessagePartProps<'li'> &
  Pick<VariantProps<typeof messageStyles>, 'align'>;

/** One line of the conversation, in a MessageList: its sender, its bubble, its footer. */
export function Message({ align, className, render, ...props }: MessageProps) {
  return renderElement(
    'li',
    mergeProps({ 'data-slot': 'message', 'data-align': align ?? 'start' }, props, {
      className: mergeClass(styles.message({ align }), className),
    }),
    render,
  );
}

/** Who says it, over the first message of their run. */
export function MessageHeader({ className, render, ...props }: MessagePartProps<'div'>) {
  return renderElement(
    'div',
    mergeProps({ 'data-slot': 'message-header' }, props, {
      className: mergeClass(styles.header(), className),
    }),
    render,
  );
}

export type MessageBubbleProps = MessagePartProps<'div'> &
  Pick<VariantProps<typeof messageStyles>, 'tone' | 'size'> & {
    /** The line being played or read now: ringed, and `aria-current` for a screen reader. */
    current?: boolean | undefined;
  };

/**
 * What is said. `tone`: `neutral` (the other side), `primary` (one's own), `muted` (a note);
 * `size`: `md`, or `sm` in a narrow panel. A `render` that is a button makes it the line's action.
 */
export function MessageBubble({
  tone,
  size,
  current,
  className,
  render,
  ...props
}: MessageBubbleProps) {
  return renderElement(
    'div',
    mergeProps(
      {
        'data-slot': 'message-bubble',
        'data-current': current ? '' : undefined,
        'aria-current': current ? 'true' : undefined,
      },
      props,
      { className: mergeClass(styles.bubble({ tone, size }), className) },
    ),
    render,
  );
}

/** Under the bubble: when it was said, whether it was read. */
export function MessageFooter({ className, render, ...props }: MessagePartProps<'div'>) {
  return renderElement(
    'div',
    mergeProps({ 'data-slot': 'message-footer' }, props, {
      className: mergeClass(styles.footer(), className),
    }),
    render,
  );
}
