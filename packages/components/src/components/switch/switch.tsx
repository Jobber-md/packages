'use client';

import * as Headless from '@ui-sdk/react/switch';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
export { createSwitchController } from '@ui-sdk/react/switch';
export type { SwitchController } from '@ui-sdk/react/switch';

type HeadlessSwitchProps = ComponentProps<typeof Headless.Switch>;

/**
 * On ui-sdk: a button and the hidden native checkbox the form submits; `data-invalid` in an
 * invalid Field. Its `data-slot` is `switch`, the thumb's `switch-thumb`. Without children it
 * draws its thumb; children replace it (a thumb of one's own). Its look is CSS (switch.css).
 */
export function Switch({ children, ...props }: Loose<HeadlessSwitchProps>) {
  return <Headless.Switch {...defined(props)}>{children ?? <SwitchThumb />}</Headless.Switch>;
}

type HeadlessThumbProps = ComponentProps<typeof Headless.SwitchThumb>;

export function SwitchThumb(props: Loose<HeadlessThumbProps>) {
  return <Headless.SwitchThumb {...defined(props)} />;
}
