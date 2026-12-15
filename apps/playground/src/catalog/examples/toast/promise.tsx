'use client';

import { Button } from '@jobber-space/components/button';
import { toast } from '@jobber-space/components/toast';

// An invented request that answers with the address the invite went to.
function sendInvite(email: string) {
  return new Promise<string>((done) => setTimeout(() => done(email), 1500));
}

export default function PromiseToast() {
  return (
    <Button
      variant="outline"
      tone="neutral"
      onClick={() =>
        toast.promise(sendInvite('ana@example.com'), {
          loading: 'Sending the invite…',
          success: (email) => ({ title: 'Invite sent', description: email }),
          error: 'The invite was not sent',
        })
      }
    >
      Invite Ana
    </Button>
  );
}
