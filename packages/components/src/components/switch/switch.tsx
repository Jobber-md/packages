'use client';

import * as Sdk from '@ui-sdk/react/switch';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';

import { switchStyles } from './switch.styles.js';

const styles = switchStyles();

export { createSwitchController } from '@ui-sdk/react/switch';
export type { SwitchController } from '@ui-sdk/react/switch';

type SdkSwitchProps = ComponentProps<typeof Sdk.Switch>;

/**
 * On ui-sdk: a button and the hidden native checkbox the form submits; `data-invalid` in an
 * invalid Field. Its `data-slot` is `switch`, the thumb's `switch-thumb`.
 */
export function Switch({ className, ...props }: Loose<SdkSwitchProps>) {
  return <Sdk.Switch {...defined(props)} className={mergeClass(styles.root(), className)} />;
}

type SdkThumbProps = ComponentProps<typeof Sdk.SwitchThumb>;

export function SwitchThumb({ className, ...props }: Loose<SdkThumbProps>) {
  return <Sdk.SwitchThumb {...defined(props)} className={mergeClass(styles.thumb(), className)} />;
}
