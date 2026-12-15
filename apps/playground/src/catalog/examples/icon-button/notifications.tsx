'use client';

import { BellIcon } from 'lucide-react';

import { Button } from '@jobber-space/components/button';
import { StatusIndicator } from '@jobber-space/components/status';

const unread = 3;

export default function Notifications() {
  return (
    // The dot is only seen, so the count goes into the name a screen reader hears.
    <Button
      variant="ghost"
      tone="neutral"
      aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
    >
      <BellIcon aria-hidden />
      {unread > 0 && <StatusIndicator tone="primary" placement="corner" />}
    </Button>
  );
}
