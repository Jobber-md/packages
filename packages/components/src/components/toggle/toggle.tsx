'use client';

import * as Sdk from '@ui-sdk/react/toggle';
import { createContext, use } from 'react';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';

import { toggleStyles } from './toggle.styles.js';

// Its controller, ui-sdk's: presses it from outside.
export { createToggleController } from '@ui-sdk/react/toggle';
export type { ToggleController } from '@ui-sdk/react/toggle';

/** Set by ToggleGroup: its toggles are segments of one control, not separate buttons. */
export const ToggleSegmentContext = createContext(false);

const looks = {
  standalone: toggleStyles({ look: 'standalone' }),
  segment: toggleStyles({ look: 'segment' }),
};

/** On ui-sdk: a button that stays pressed (`data-pressed`); inside a ToggleGroup, a segment. */
export function Toggle({ className, ...props }: Loose<ComponentProps<typeof Sdk.Toggle>>) {
  const segment = use(ToggleSegmentContext);

  return (
    <Sdk.Toggle
      className={mergeClass(segment ? looks.segment : looks.standalone, className)}
      {...defined(props)}
    />
  );
}
