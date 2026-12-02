'use client';

import * as Sdk from '@ui-sdk/react/toggle';
import { createContext, use } from 'react';
import type { ComponentProps } from 'react';

import { mergeClass } from '#/utils/cn.js';

import { toggleStyles } from './toggle.styles.js';

/** Set by ToggleGroup: its toggles are segments of one control, not separate buttons. */
export const ToggleSegmentContext = createContext(false);

const looks = {
  standalone: toggleStyles({ look: 'standalone' }),
  segment: toggleStyles({ look: 'segment' }),
};

/** On ui-sdk: a button that stays pressed (`data-pressed`); inside a ToggleGroup, a segment. */
export function Toggle({ className, ...props }: ComponentProps<typeof Sdk.Toggle>) {
  const segment = use(ToggleSegmentContext);

  return (
    <Sdk.Toggle
      className={mergeClass(segment ? looks.segment : looks.standalone, className)}
      {...props}
    />
  );
}
