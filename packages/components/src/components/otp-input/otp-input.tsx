'use client';

import * as Headless from '@ui-sdk/react/otp-input';
import { Fragment } from 'react';
import type { ComponentProps } from 'react';

import { repeat } from '@jobber-space/utils/arrays';

import { withLook } from '#/sdk/look.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import type { Look } from '#/variants/variant-of.js';

export { createOTPInputController } from '@ui-sdk/react/otp-input';
export type { OTPInputController, OTPInputPattern } from '@ui-sdk/react/otp-input';

type HeadlessOTPInputProps = ComponentProps<typeof Headless.OTPInput>;

export type OTPInputProps = Loose<HeadlessOTPInputProps> &
  Look<'otp-input'> & {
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
 *
 * Its look is the app's CSS, by its parts' slots and ui-sdk's states.
 */
export function OTPInput({ groups, children, ...props }: OTPInputProps) {
  return (
    <Headless.OTPInput {...defined(withLook('otp-input', props))}>
      {children ?? <OTPInputSlots groups={groups ?? [props.maxLength ?? 6]} />}
    </Headless.OTPInput>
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

type HeadlessGroupProps = ComponentProps<typeof Headless.OTPInputGroup>;

export function OTPInputGroup(props: Loose<HeadlessGroupProps>) {
  return <Headless.OTPInputGroup {...defined(props)} />;
}

type HeadlessSlotProps = ComponentProps<typeof Headless.OTPInputSlot>;

/** One character of the code, at `index` from 0; without children it shows the character. */
export function OTPInputSlot(props: Loose<HeadlessSlotProps>) {
  return <Headless.OTPInputSlot {...defined(props)} />;
}

type HeadlessSeparatorProps = ComponentProps<typeof Headless.OTPInputSeparator>;

/** Drawn between groups: a dash unless given children. */
export function OTPInputSeparator({ children, ...props }: Loose<HeadlessSeparatorProps>) {
  return (
    <Headless.OTPInputSeparator {...defined(props)}>
      {children ?? <span data-slot="otp-input-separator-icon" aria-hidden />}
    </Headless.OTPInputSeparator>
  );
}
