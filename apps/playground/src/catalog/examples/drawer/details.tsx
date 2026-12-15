'use client';

import { Button } from '@jobber-space/components/button';
import {
  Drawer,
  DrawerClose,
  DrawerCloseButton,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@jobber-space/components/drawer';
import { toast } from '@jobber-space/components/toast';

const facts = [
  ['Caller', 'Elena Ciobanu'],
  ['Topic', 'A refund for a late order'],
  ['Length', '6 min 40 s'],
  ['Score', '64%'],
] as const;

export default function Details() {
  return (
    <Drawer side="right">
      <DrawerTrigger render={<Button variant="outline" tone="neutral" />}>
        Open the call
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Call on 12 November</DrawerTitle>
          <DrawerDescription>Answered by Ion Rusu.</DrawerDescription>
        </DrawerHeader>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-md">
          {facts.map(([term, value]) => (
            <div key={term} className="contents">
              <dt className="text-neutral-muted">{term}</dt>
              <dd className="text-neutral">{value}</dd>
            </div>
          ))}
        </dl>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" tone="neutral" />}>Close</DrawerClose>
          <DrawerClose render={<Button />} onClick={() => toast.success('Marked as reviewed')}>
            Mark as reviewed
          </DrawerClose>
        </DrawerFooter>
        <DrawerCloseButton />
      </DrawerContent>
    </Drawer>
  );
}
