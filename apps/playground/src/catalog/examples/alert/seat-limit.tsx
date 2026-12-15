'use client';

import { TriangleAlertIcon } from 'lucide-react';

import { Alert, AlertActions, AlertBody, AlertTitle } from '@jobber-space/components/alert';
import { Button } from '@jobber-space/components/button';

export default function SeatLimit() {
  return (
    <Alert tone="warning" className="w-full max-w-lg">
      <TriangleAlertIcon aria-hidden />
      <AlertBody>
        <AlertTitle>9 of 10 seats used</AlertTitle>
        <p>One more person can join the team on the current plan.</p>
      </AlertBody>
      <AlertActions>
        <Button size="sm" variant="outline" tone="neutral">
          Change plan
        </Button>
      </AlertActions>
    </Alert>
  );
}
