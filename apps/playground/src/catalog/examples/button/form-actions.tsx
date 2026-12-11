'use client';

import { Button } from '@jobber-space/components/button';

export default function FormActions() {
  return (
    <div className="flex items-center gap-2">
      <Button variant="ghost" tone="neutral">
        Cancel
      </Button>
      <Button type="submit">Save changes</Button>
    </div>
  );
}
