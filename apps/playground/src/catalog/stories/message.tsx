import {
  Message,
  MessageBubble,
  MessageFooter,
  MessageHeader,
  MessageList,
} from '@jobber-space/components/message';
import { messageStyles } from '@jobber-space/components/message/styles';

import { attributes, boolean, variantsOf } from '../controls';
import { defineStory } from '../story';

const controls = {
  ...variantsOf(messageStyles, ['size']),
  footers: boolean(true),
};

export const messageStory = defineStory({
  slug: 'message',
  name: 'Message',
  category: 'display',
  about: 'A conversation’s lines: who says it, the bubble at the start or the end, a note between',
  module: '@jobber-space/components/message',
  imports: 'Message, MessageBubble, MessageFooter, MessageHeader, MessageList',
  controls,
  render: ({ size, footers }) => (
    <MessageList aria-label="Transcript" className="w-full max-w-md">
      <Message>
        <MessageHeader>Agent</MessageHeader>
        <MessageBubble tone="primary" size={size}>
          Good morning, this is the clinic calling about your appointment.
        </MessageBubble>
      </Message>
      <Message>
        <MessageBubble tone="primary" size={size}>
          Is Tuesday at nine still good for you?
        </MessageBubble>
        {footers && <MessageFooter>0:05</MessageFooter>}
      </Message>
      <Message align="end">
        <MessageHeader>Ana</MessageHeader>
        <MessageBubble size={size}>Yes, it is. Could you send the address by email?</MessageBubble>
        {footers && <MessageFooter>0:11</MessageFooter>}
      </Message>
      <Message align="center">
        <MessageBubble tone="muted">The agent sent an email to ana@example.com</MessageBubble>
      </Message>
      <Message>
        <MessageHeader>Agent</MessageHeader>
        <MessageBubble tone="primary" size={size}>
          Done. Have a good day.
        </MessageBubble>
        {footers && <MessageFooter>0:19</MessageFooter>}
      </Message>
    </MessageList>
  ),
  code: (values) =>
    `<MessageList aria-label="Transcript">\n  <Message>\n    <MessageHeader>Agent</MessageHeader>\n    <MessageBubble tone="primary"${attributes(controls, values, ['size'])}>Good morning…</MessageBubble>\n  </Message>\n  <Message align="end">\n    <MessageHeader>Ana</MessageHeader>\n    <MessageBubble${attributes(controls, values, ['size'])}>Yes, it is…</MessageBubble>${values.footers ? '\n    <MessageFooter>0:11</MessageFooter>' : ''}\n  </Message>\n  <Message align="center">\n    <MessageBubble tone="muted">The agent sent an email…</MessageBubble>\n  </Message>\n</MessageList>`,
});
