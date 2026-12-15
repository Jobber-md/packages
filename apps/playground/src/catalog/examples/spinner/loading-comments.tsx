'use client';

import { Spinner } from '@jobber-space/components/spinner';

export default function LoadingComments() {
  return (
    // An output is a status, so a screen reader hears the words; the spinner is only seen.
    <output className="flex items-center gap-2 text-md text-neutral-muted">
      <Spinner />
      Loading comments…
    </output>
  );
}
