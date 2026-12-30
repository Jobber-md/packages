'use client';

import {
  Message,
  MessageBubble,
  MessageFooter,
  MessageHeader,
} from '@jobber-space/components/message';

export default function SupportChat() {
  return (
    // The list is the app's: an ordered list, each message one of its items.
    <ol aria-label="Conversation with Ana Rusu" className="flex w-full max-w-md flex-col gap-1">
      <Message render={<li />}>
        <MessageHeader>Ana Rusu</MessageHeader>
        <MessageBubble>Hi! My order hasn’t arrived yet. It was due on Monday.</MessageBubble>
        <MessageFooter>10:02</MessageFooter>
      </Message>
      <Message layout="center" render={<li />}>
        <MessageBubble tone="muted">Ion Ceban joined the conversation</MessageBubble>
      </Message>
      <Message layout="end" render={<li />}>
        <MessageHeader>You</MessageHeader>
        <MessageBubble tone="primary">
          Sorry about that, Ana. Let me check where it is.
        </MessageBubble>
      </Message>
      <Message layout="end" render={<li />}>
        <MessageBubble tone="primary">
          It left the warehouse yesterday and arrives tomorrow before noon.
        </MessageBubble>
        <MessageFooter>10:05 · Read</MessageFooter>
      </Message>
    </ol>
  );
}
