import {
  Message,
  MessageBubble,
  MessageFooter,
  MessageHeader,
} from '@jobber-space/components/message';
import { themeVariants } from '@jobber-space/components/variants';

import { attributes, boolean, given, look } from '../controls';
import { defineStory } from '../story';

const controls = {
  size: look(themeVariants['message-bubble'].size),
  footers: boolean(true),
};

export const messageStory = defineStory({
  slug: 'message',
  name: 'Message',
  category: 'display',
  about: 'A conversation’s lines: who says it, the bubble at the start or the end, a note between',
  module: '@jobber-space/components/message',
  imports: 'Message, MessageBubble, MessageFooter, MessageHeader',
  controls,
  render: ({ size, footers }) => (
    // The list is the app's: an <ol> here, each message one of its items.
    <ol aria-label="Transcript" className="flex w-full max-w-md flex-col gap-1">
      <Message render={<li />}>
        <MessageHeader>Agent</MessageHeader>
        <MessageBubble tone="primary" size={given(size)}>
          Good morning, this is the clinic calling about your appointment.
        </MessageBubble>
      </Message>
      <Message render={<li />}>
        <MessageBubble tone="primary" size={given(size)}>
          Is Tuesday at nine still good for you?
        </MessageBubble>
        {footers && <MessageFooter>0:05</MessageFooter>}
      </Message>
      <Message layout="end" render={<li />}>
        <MessageHeader>Ana</MessageHeader>
        <MessageBubble size={given(size)}>
          Yes, it is. Could you send the address by email?
        </MessageBubble>
        {footers && <MessageFooter>0:11</MessageFooter>}
      </Message>
      <Message layout="center" render={<li />}>
        <MessageBubble tone="muted">The agent sent an email to ana@example.com</MessageBubble>
      </Message>
      <Message render={<li />}>
        <MessageHeader>Agent</MessageHeader>
        <MessageBubble tone="primary" size={given(size)}>
          Done. Have a good day.
        </MessageBubble>
        {footers && <MessageFooter>0:19</MessageFooter>}
      </Message>
    </ol>
  ),
  code: (values) =>
    `<ol aria-label="Transcript" className="flex flex-col gap-1">\n  <Message render={<li />}>\n    <MessageHeader>Agent</MessageHeader>\n    <MessageBubble tone="primary"${attributes(controls, values, ['size'])}>Good morning…</MessageBubble>\n  </Message>\n  <Message layout="end" render={<li />}>\n    <MessageHeader>Ana</MessageHeader>\n    <MessageBubble${attributes(controls, values, ['size'])}>Yes, it is…</MessageBubble>${values.footers ? '\n    <MessageFooter>0:11</MessageFooter>' : ''}\n  </Message>\n  <Message layout="center" render={<li />}>\n    <MessageBubble tone="muted">The agent sent an email…</MessageBubble>\n  </Message>\n</ol>`,
});
