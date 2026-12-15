'use client';

import { StarIcon } from 'lucide-react';
import { useState } from 'react';

import { Toggle } from '@jobber-space/components/toggle';

export default function Star() {
  const [starred, setStarred] = useState(false);

  return (
    <div className="flex w-80 items-center justify-between text-md text-neutral">
      Quarterly report
      {/* The name stays "Star": a screen reader hears "pressed" from the toggle itself. */}
      <Toggle pressed={starred} onPressedChange={setStarred} aria-label="Star">
        <StarIcon aria-hidden fill={starred ? 'currentColor' : 'none'} />
      </Toggle>
    </div>
  );
}
