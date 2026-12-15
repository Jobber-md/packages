'use client';

import { Field, FieldDescription, FieldLabel } from '@jobber-space/components/field';
import { Kbd, KbdGroup, KbdShortcut } from '@jobber-space/components/kbd';
import { Textarea } from '@jobber-space/components/textarea';

export default function ComposerHint() {
  return (
    <Field className="w-96">
      <FieldLabel>Reply</FieldLabel>
      <Textarea placeholder="Write a reply…" />
      {/* The field's description, so a screen reader reads the keys with the textarea. */}
      <FieldDescription className="flex flex-wrap items-center gap-1">
        <KbdShortcut shortcut="mod+enter" /> to send,
        <KbdGroup>
          <Kbd>Shift</Kbd>
          <Kbd>Enter</Kbd>
        </KbdGroup>
        for a new line
      </FieldDescription>
    </Field>
  );
}
