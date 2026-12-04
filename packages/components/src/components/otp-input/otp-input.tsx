'use client';

import * as Sdk from '@ui-sdk/react/otp-input';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';

import { otpInputStyles } from './otp-input.styles.js';

const styles = otpInputStyles();

export { createOTPInputController } from '@ui-sdk/react/otp-input';
export type { OTPInputController, OTPInputPattern } from '@ui-sdk/react/otp-input';

type SdkOTPInputProps = ComponentProps<typeof Sdk.OTPInput>;

/**
 * A one-time code, on ui-sdk: one real input (typing, pasting, autofill, undo, the form)
 * under slots that show its characters, so a screen reader meets one field with the whole
 * code, named by the Field's label or `aria-label`. `maxLength` is the code's length (6 by
 * default), `pattern` what it takes (`digits` by default), `onValueCommit` runs once every
 * slot is filled. Their `data-slot` is ui-sdk's: `otp-input`, `otp-input-slot`…
 *
 * ```tsx
 * <OTPInput maxLength={6}>
 *   <OTPInputGroup>
 *     <OTPInputSlot index={0} />
 *     …
 *   </OTPInputGroup>
 * </OTPInput>
 * ```
 */
export function OTPInput({ className, ...props }: Loose<SdkOTPInputProps>) {
  return <Sdk.OTPInput {...defined(props)} className={mergeClass(styles.root(), className)} />;
}

type SdkGroupProps = ComponentProps<typeof Sdk.OTPInputGroup>;

export function OTPInputGroup({ className, ...props }: Loose<SdkGroupProps>) {
  return (
    <Sdk.OTPInputGroup {...defined(props)} className={mergeClass(styles.group(), className)} />
  );
}

type SdkSlotProps = ComponentProps<typeof Sdk.OTPInputSlot>;

/** One character of the code, at `index` from 0; without children it shows the character. */
export function OTPInputSlot({ className, ...props }: Loose<SdkSlotProps>) {
  return <Sdk.OTPInputSlot {...defined(props)} className={mergeClass(styles.slot(), className)} />;
}

type SdkSeparatorProps = ComponentProps<typeof Sdk.OTPInputSeparator>;

/** Drawn between groups, like a dash. */
export function OTPInputSeparator({ className, ...props }: Loose<SdkSeparatorProps>) {
  return (
    <Sdk.OTPInputSeparator
      {...defined(props)}
      className={mergeClass(styles.separator(), className)}
    />
  );
}
