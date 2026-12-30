'use client';

import { CheckIcon, CopyIcon } from 'lucide-react';

import { useCopy } from '@jobber-space/components/copy';
import { Field, FieldLabel } from '@jobber-space/components/field';
import {
  InputGroup,
  InputGroupButton,
  InputGroupInput,
} from '@jobber-space/components/input-group';
import { toast } from '@jobber-space/components/toast';

const link = 'https://example.com/join/4F7K';

export default function CopyLink() {
  const { copied, copy } = useCopy({
    // The browser may refuse the clipboard: the person is told, and can still select the link.
    onError: () => {
      toast.error('The link could not be copied');
    },
  });

  return (
    <Field className="w-80">
      <FieldLabel>Invitation link</FieldLabel>
      <InputGroup>
        <InputGroupInput value={link} readOnly />
        <InputGroupButton aria-label="Copy the link" onClick={() => copy(link)}>
          {copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
        </InputGroupButton>
      </InputGroup>
    </Field>
  );
}
