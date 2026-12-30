'use client';

import { InboxIcon } from 'lucide-react';

import { Button } from '@jobber-space/components/button';
import {
  Empty,
  EmptyActions,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@jobber-space/components/empty';
import { IconTile } from '@jobber-space/components/icon-tile';

export default function EmptyState() {
  return (
    <Empty variant="muted" className="w-full max-w-md">
      <IconTile variant="soft" tone="primary" size="lg" className="rounded-full">
        <InboxIcon aria-hidden />
      </IconTile>
      <EmptyHeader>
        <EmptyTitle>No tickets yet</EmptyTitle>
        <EmptyDescription>A ticket shows up here once a client writes to support.</EmptyDescription>
      </EmptyHeader>
      <EmptyActions>
        <Button variant="outline" tone="neutral">
          Connect a mailbox
        </Button>
      </EmptyActions>
    </Empty>
  );
}
