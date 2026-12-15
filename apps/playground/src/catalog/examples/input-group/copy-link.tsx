'use client';

import { CopyIcon } from 'lucide-react';

import { Field, FieldLabel } from '@jobber-space/components/field';
import {
  InputGroup,
  InputGroupButton,
  InputGroupInput,
} from '@jobber-space/components/input-group';
import { toast } from '@jobber-space/components/toast';

const link = 'https://example.com/join/4F7K';

export default function CopyLink() {
  async function copy() {
    // The browser may refuse the clipboard: the person is told, and can still select the link.
    try {
      await navigator.clipboard.writeText(link);
      toast.success('Link copied');
    } catch {
      toast.error('The link could not be copied');
    }
  }

  return (
    <Field className="w-80">
      <FieldLabel>Invitation link</FieldLabel>
      <InputGroup>
        <InputGroupInput value={link} readOnly />
        <InputGroupButton aria-label="Copy the link" onClick={copy}>
          <CopyIcon aria-hidden />
        </InputGroupButton>
      </InputGroup>
    </Field>
  );
}
