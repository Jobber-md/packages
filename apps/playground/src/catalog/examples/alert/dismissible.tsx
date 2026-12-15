'use client';

import { LightbulbIcon } from 'lucide-react';
import { useState } from 'react';

import {
  Alert,
  AlertActions,
  AlertBody,
  AlertClose,
  AlertTitle,
} from '@jobber-space/components/alert';
import { Button } from '@jobber-space/components/button';

export default function Dismissible() {
  // An app keeps this with the person's settings, so the tip stays hidden on the next visit.
  const [hidden, setHidden] = useState(false);

  if (hidden) {
    return (
      <Button variant="ghost" tone="neutral" onClick={() => setHidden(false)}>
        Show the tip again
      </Button>
    );
  }

  return (
    <Alert tone="info" className="w-full max-w-lg">
      <LightbulbIcon aria-hidden />
      <AlertBody>
        <AlertTitle>Send invoices in bulk</AlertTitle>
        <p>Choose several invoices in the list, then send them all at once.</p>
      </AlertBody>
      <AlertActions>
        <AlertClose aria-label="Hide the tip" onClick={() => setHidden(true)} />
      </AlertActions>
    </Alert>
  );
}
