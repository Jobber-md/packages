'use client';

import { CopyButton } from '@jobber-space/components/copy-button';
import { Input } from '@jobber-space/components/input';
import { toast } from '@jobber-space/components/toast';

const link = 'https://app.example.com/invite/7f3k9q';

export default function ClipboardRefused() {
  return (
    <div className="flex w-96 items-center gap-2">
      {/* Read-only, so the link can still be selected by hand when copying fails. */}
      <Input value={link} readOnly aria-label="Invite link" />
      <CopyButton
        text={link}
        variant="outline"
        size="md"
        aria-label="Copy the invite link"
        onError={() => {
          toast.error('The link was not copied', {
            description: 'Select it in the field and copy it by hand.',
          });
        }}
      />
    </div>
  );
}
