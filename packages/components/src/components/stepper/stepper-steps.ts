import type { stepper } from '@ui-sdk/core/stepper';
import type { PrimitiveHandle } from '@ui-sdk/react/primitive';
import { createContext, use, useState } from 'react';

/*
 * The steps ui-sdk's stepper knows while the page hydrates. Until a step is on the page, its status
 * is counted from the steps rendered so far, and ui-sdk forgets those a moment after their render:
 * when React pauses between two steps, the second is counted without the first, and hydrates as
 * `data-complete` where the server wrote `data-upcoming`. A step named to the instance apart from
 * its render isn't forgotten. Checked on ui-sdk 0.1.0-beta.26: this goes, and Stepper is
 * `Headless.Stepper` again, with the first release that has vercel-labs/ui#2430 and #2435.
 */

export type StepperInstance = PrimitiveHandle<typeof stepper>['instance'];

/** The stepper around a step. It is one for the stepper's life, so no reader renders again for it. */
export const StepperInstanceContext = createContext<StepperInstance | null>(null);

type Step = {
  value: string;
  disabled?: boolean | undefined;
  completed?: boolean | undefined;
};

/** Names a step to the stepper around it, before the step's first render. */
export function useKeptStep({ value, disabled = false, completed = false }: Step) {
  const instance = use(StepperInstanceContext);

  // Once, and only until the page has the steps: ui-sdk then keeps their order itself, and lets a
  // step go as it leaves the page, a kept one too.
  useState(() => {
    if (instance?.get().order.length === 0) {
      instance.part('item', { value, disabled, completed });
    }
  });
}
