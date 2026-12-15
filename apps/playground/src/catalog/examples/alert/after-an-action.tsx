'use client';

import { CircleXIcon } from 'lucide-react';
import { useState } from 'react';

import { Alert, AlertBody, AlertTitle } from '@jobber-space/components/alert';
import { Button } from '@jobber-space/components/button';

// An invented request that fails, as a server would refuse it.
function publish() {
  return new Promise<void>((_, fail) =>
    setTimeout(() => fail(new Error('The price list has no prices')), 1000),
  );
}

export default function AfterAnAction() {
  const [error, setError] = useState<string | null>(null);

  async function onPublish() {
    setError(null);

    try {
      await publish();
    } catch {
      setError('Add a price to each item, then publish again.');
    }
  }

  return (
    <div className="flex w-full max-w-lg flex-col items-start gap-3">
      {error && (
        // It appears after a press, so role="alert" has a screen reader announce it.
        <Alert tone="danger" role="alert">
          <CircleXIcon aria-hidden />
          <AlertBody>
            <AlertTitle>The price list wasn’t published</AlertTitle>
            <p>{error}</p>
          </AlertBody>
        </Alert>
      )}
      <Button onClick={onPublish}>Publish</Button>
    </div>
  );
}
