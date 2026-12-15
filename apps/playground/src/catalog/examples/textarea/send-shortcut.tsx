'use client';

import { useState } from 'react';

import { Button } from '@jobber-space/components/button';
import { Field, FieldDescription, FieldLabel } from '@jobber-space/components/field';
import { Textarea } from '@jobber-space/components/textarea';

export default function SendShortcut() {
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState(['Good opening, the client relaxed at once.']);

  function send() {
    if (!comment.trim()) {
      return;
    }

    setComments((current) => [...current, comment.trim()]);
    setComment('');
  }

  return (
    <div className="flex w-80 flex-col gap-3">
      <ul className="flex flex-col gap-2 text-md text-neutral">
        {comments.map((text) => (
          <li key={text}>{text}</li>
        ))}
      </ul>
      <Field>
        <FieldLabel>Comment</FieldLabel>
        <Textarea
          value={comment}
          onValueChange={setComment}
          submitShortcut="mod+enter"
          onSubmit={send}
        />
        <FieldDescription>Enter adds a line; ⌘ or Ctrl with Enter sends.</FieldDescription>
      </Field>
      <Button onClick={send} className="self-end">
        Send
      </Button>
    </div>
  );
}
