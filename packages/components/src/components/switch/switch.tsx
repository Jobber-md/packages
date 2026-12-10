'use client';

import * as Sdk from '@ui-sdk/react/switch';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
export { createSwitchController } from '@ui-sdk/react/switch';
export type { SwitchController } from '@ui-sdk/react/switch';

type SdkSwitchProps = ComponentProps<typeof Sdk.Switch>;

/**
 * On ui-sdk: a button and the hidden native checkbox the form submits; `data-invalid` in an
 * invalid Field. Its `data-slot` is `switch`, the thumb's `switch-thumb`. Without children it
 * draws its thumb; children replace it (a thumb of one's own). Its look is CSS (switch.css).
 */
export function Switch({ children, ...props }: Loose<SdkSwitchProps>) {
  return <Sdk.Switch {...defined(props)}>{children ?? <SwitchThumb />}</Sdk.Switch>;
}

type SdkThumbProps = ComponentProps<typeof Sdk.SwitchThumb>;

export function SwitchThumb(props: Loose<SdkThumbProps>) {
  return <Sdk.SwitchThumb {...defined(props)} />;
}
