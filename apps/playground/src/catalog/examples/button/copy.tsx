'use client';

import { CheckIcon, CopyIcon } from 'lucide-react';

import { Button } from '@jobber-space/components/button';
import { useCopy } from '@jobber-space/components/copy';
import { Input } from '@jobber-space/components/input';
import { toast } from '@jobber-space/components/toast';

const link = 'https://app.example.com/invite/7f3k9q';

export default function Copy() {
  const { copied, copy } = useCopy({
    onError: () => {
      toast.error('The link was not copied', {
        description: 'Select it in the field and copy it by hand.',
      });
    },
  });

  return (
    <div className="flex w-full max-w-md items-center gap-2">
      {/* Read-only, so the link can still be selected by hand when copying fails. */}
      <Input value={link} readOnly aria-label="Invite link" />
      <Button variant="outline" tone="neutral" onClick={() => copy(link)}>
        {copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
        {/* Both texts in one cell: the button is as wide as the longer one and doesn't jump. */}
        <span className="grid *:col-start-1 *:row-start-1">
          <span className={copied ? 'invisible' : undefined}>Copy link</span>
          <span className={copied ? undefined : 'invisible'}>Copied</span>
        </span>
      </Button>
    </div>
  );
}
