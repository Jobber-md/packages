'use client';

import { FileTextIcon, PlusIcon } from 'lucide-react';

import { Button } from '@jobber-space/components/button';
import { Card, CardContent, CardHeader, CardTitle } from '@jobber-space/components/card';
import {
  Empty,
  EmptyActions,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@jobber-space/components/empty';
import { IconTile } from '@jobber-space/components/icon-tile';

export default function FirstUse() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle level={2}>Invoices</CardTitle>
      </CardHeader>
      <CardContent>
        <Empty>
          <IconTile variant="soft" tone="primary" size="lg" className="rounded-full">
            <FileTextIcon aria-hidden />
          </IconTile>
          <EmptyHeader>
            <EmptyTitle level={3}>No invoices yet</EmptyTitle>
            <EmptyDescription>
              Invoices you send to customers show up here, with what they still owe.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyActions>
            <Button size="sm">
              <PlusIcon aria-hidden />
              New invoice
            </Button>
          </EmptyActions>
        </Empty>
      </CardContent>
    </Card>
  );
}
