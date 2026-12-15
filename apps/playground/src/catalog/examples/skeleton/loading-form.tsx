'use client';

import { FieldSkeleton } from '@jobber-space/components/field';
import { ControlSkeleton } from '@jobber-space/components/skeleton';

export default function LoadingForm() {
  return (
    <div aria-busy className="flex w-80 flex-col gap-4">
      <FieldSkeleton />
      <FieldSkeleton description />
      <ControlSkeleton className="w-32" />
    </div>
  );
}
