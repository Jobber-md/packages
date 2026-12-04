'use client';

import * as Sdk from '@ui-sdk/react/otp-input';
import { MinusIcon } from 'lucide-react';
import { Fragment } from 'react';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';
import { repeat } from '#/utils/repeat.js';

import { otpInputStyles } from './otp-input.styles.js';

const styles = otpInputStyles();

export { createOTPInputController } from '@ui-sdk/react/otp-input';
export type { OTPInputController, OTPInputPattern } from '@ui-sdk/react/otp-input';

type SdkOTPInputProps = ComponentProps<typeof Sdk.OTPInput>;

export type OTPInputProps = Loose<SdkOTPInputProps> & {
  /**
   * Without children, how the slots it draws are grouped, with a dash between groups:
   * `[3, 3]` for `123-456`. One group of `maxLength` slots by default.
   */
  groups?: readonly number[] | undefined;
};

/**
 * A one-time code, on ui-sdk: one real input (typing, pasting, autofill, undo, the form)
 * under slots that show its characters, so a screen reader meets one field with the whole
 * code, named by the Field's label or `aria-label`. `maxLength` is the code's length (6 by
 * default), `pattern` what it takes (`digits` by default), `onValueCommit` runs once every
 * slot is filled. Their `data-slot` is ui-sdk's: `otp-input`, `otp-input-slot`…
 *
 * Without children it draws a slot per character, in `groups` (`[3, 3]`) or one group;
 * children replace them, for slots of one's own:
 *
 * ```tsx
 * <OTPInput maxLength={6} groups={[3, 3]} />
 *
 * <OTPInput maxLength={6}>
 *   <OTPInputGroup>
 *     <OTPInputSlot index={0} />
 *     …
 *   </OTPInputGroup>
 * </OTPInput>
 * ```
 */
export function OTPInput({ groups, className, children, ...props }: OTPInputProps) {
  return (
    <Sdk.OTPInput {...defined(props)} className={mergeClass(styles.root(), className)}>
      {children ?? <OTPInputSlots groups={groups ?? [props.maxLength ?? 6]} />}
    </Sdk.OTPInput>
  );
}

/** The groups of slots, a dash between: `[3, 3]` is three slots, a dash, three slots. */
function OTPInputSlots({ groups }: { groups: readonly number[] }) {
  let start = 0;

  return groups.map((size, group) => {
    const first = start;

    start += size;

    return (
      <Fragment key={first}>
        {group > 0 ? <OTPInputSeparator /> : null}
        <OTPInputGroup>
          {repeat(size, (index) => (
            <OTPInputSlot key={index} index={first + index} />
          ))}
        </OTPInputGroup>
      </Fragment>
    );
  });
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

/** Drawn between groups: a dash unless given children. */
export function OTPInputSeparator({ className, children, ...props }: Loose<SdkSeparatorProps>) {
  return (
    <Sdk.OTPInputSeparator
      {...defined(props)}
      className={mergeClass(styles.separator(), className)}
    >
      {children ?? <MinusIcon aria-hidden />}
    </Sdk.OTPInputSeparator>
  );
}
