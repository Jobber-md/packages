'use client';

import * as Headless from '@ui-sdk/react/toggle';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';

// Its controller, ui-sdk's: presses it from outside.
export { createToggleController } from '@ui-sdk/react/toggle';
export type { ToggleController } from '@ui-sdk/react/toggle';

/**
 * On ui-sdk: a button that stays pressed (`data-pressed`); inside a segmented ToggleGroup, a
 * segment. Its look is CSS (toggle.css), which reads the group around it.
 */
export function Toggle(props: Loose<ComponentProps<typeof Headless.Toggle>>) {
  return <Headless.Toggle {...defined(props)} />;
}
