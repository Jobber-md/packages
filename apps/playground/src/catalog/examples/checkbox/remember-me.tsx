'use client';

import { useId } from 'react';

import { Checkbox } from '@jobber-space/components/checkbox';

export default function RememberMe() {
  const id = useId();

  return (
    // The label is tied to the box by its id: pressing the words ticks it too.
    <div className="flex items-center gap-2">
      <Checkbox id={id} name="remember" defaultChecked />
      <label htmlFor={id} className="text-md text-neutral">
        Keep me signed in on this device
      </label>
    </div>
  );
}
