'use client';

import * as Headless from '@ui-sdk/react/separator';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';

/**
 * On ui-sdk: a line announced as a separator, or `decorative` for one that is only visual. Its
 * look is CSS (separator.css), by ui-sdk's `data-orientation`.
 */
export function Separator({
  orientation = 'horizontal',
  ...props
}: Loose<ComponentProps<typeof Headless.Separator>>) {
  return <Headless.Separator orientation={orientation} {...defined(props)} />;
}
