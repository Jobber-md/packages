'use client';

import * as Sdk from '@ui-sdk/react/separator';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';

import { separatorStyles } from './separator.styles.js';

/** On ui-sdk: a line announced as a separator, or `decorative` for one that is only visual. */
export function Separator({
  orientation = 'horizontal',
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.Separator>>) {
  return (
    <Sdk.Separator
      orientation={orientation}
      className={mergeClass(separatorStyles({ orientation }), className)}
      {...defined(props)}
    />
  );
}
