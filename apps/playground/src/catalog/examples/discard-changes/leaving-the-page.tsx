'use client';

import { useState } from 'react';

import { Button } from '@jobber-space/components/button';
import { DiscardChangesDialog, useLeaveGuard } from '@jobber-space/components/discard-changes';
import { Field, FieldLabel } from '@jobber-space/components/field';
import { TextLink } from '@jobber-space/components/text-link';
import { Textarea } from '@jobber-space/components/textarea';
import { toast } from '@jobber-space/components/toast';

export default function LeavingThePage() {
  const [saved, setSaved] = useState('');
  const [note, setNote] = useState('');
  const changed = note !== saved;
  const leave = useLeaveGuard(changed);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Field>
        <FieldLabel>Note for the trainer</FieldLabel>
        <Textarea value={note} onValueChange={setNote} />
      </Field>
      <div className="flex items-center gap-3">
        <Button
          size="sm"
          disabled={!changed}
          onClick={() => {
            setSaved(note);
            toast.success('Note saved');
          }}
        >
          Save
        </Button>
        <span className="text-sm text-neutral-muted">
          {changed ? 'Unsaved changes' : 'Nothing unsaved'}
        </span>
      </div>
      <p className="text-sm text-neutral-muted">
        Next: <TextLink href="/components/dialog">the dialog’s page</TextLink>.
      </p>
      <DiscardChangesDialog {...leave.dialog} />
    </div>
  );
}
