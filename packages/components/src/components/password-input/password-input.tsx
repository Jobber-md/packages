'use client';

import * as Sdk from '@ui-sdk/react/password-input';
import { EyeIcon, EyeOffIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import type { ControlSize } from '#/styles/recipes.js';
import { cn, mergeClass } from '#/utils/cn.js';

import { passwordInputStyles } from './password-input.styles.js';

const styles = passwordInputStyles();

export { createPasswordInputController } from '@ui-sdk/react/password-input';
export type { PasswordInputController } from '@ui-sdk/react/password-input';

type SdkPasswordInputProps = ComponentProps<typeof Sdk.PasswordInput>;

/**
 * A password, on ui-sdk: a native password input and a toggle that shows it (`aria-pressed`
 * says whether it's shown), wired to the Field it's in. The value, `name`, `autoComplete`
 * (`current-password` by default, `new-password` to set one), `required` and `disabled` go
 * on the root, the input's other attributes on PasswordInputControl. It hides the password
 * again when its form is submitted or reset and when the page is left, and keeps the caret
 * in place when the toggle is pressed. Their `data-slot` is ui-sdk's: `password-input`,
 * `password-input-control`, `password-input-toggle`.
 *
 * Without children it draws the input and the toggle; children replace them (a control with
 * attributes of its own, a toggle with its own text):
 *
 * ```tsx
 * <Field>
 *   <FieldLabel>Password</FieldLabel>
 *   <PasswordInput value={…} onValueChange={…}>
 *     <PasswordInputControl placeholder="At least 10 characters" />
 *     <PasswordInputToggle />
 *   </PasswordInput>
 *   <PasswordInputCapsLock />
 * </Field>
 * ```
 */
export function PasswordInput({
  size,
  className,
  children,
  ...props
}: Loose<SdkPasswordInputProps> & { size?: ControlSize | undefined }) {
  return (
    <Sdk.PasswordInput {...defined(props)} className={mergeClass(styles.root({ size }), className)}>
      {children ?? (
        <>
          <PasswordInputControl />
          <PasswordInputToggle />
        </>
      )}
    </Sdk.PasswordInput>
  );
}

type SdkControlProps = ComponentProps<typeof Sdk.PasswordInputControl>;

/**
 * The native input. Shown, the password is plain text: nothing capitalises, corrects or
 * spell-checks it.
 */
export function PasswordInputControl({ className, ...props }: Loose<SdkControlProps>) {
  return (
    <Sdk.PasswordInputControl
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      {...defined(props)}
      className={mergeClass(styles.control(), className)}
    />
  );
}

type SdkToggleProps = ComponentProps<typeof Sdk.PasswordInputToggle>;

/**
 * Shows and hides the password: an eye, crossed out while it's shown. Named by what it does,
 * "Show password" unless `aria-label` says otherwise, and the name stays: `aria-pressed`
 * says whether it's shown.
 */
export function PasswordInputToggle({ className, children, ...props }: Loose<SdkToggleProps>) {
  return (
    <Sdk.PasswordInputToggle
      aria-label="Show password"
      {...defined(props)}
      className={mergeClass(styles.toggle(), className)}
    >
      {children ??
        ((state) => (state.visible ? <EyeOffIcon aria-hidden /> : <EyeIcon aria-hidden />))}
    </Sdk.PasswordInputToggle>
  );
}

/**
 * A warning under the input while Caps Lock is on and the input has focus: a password typed
 * in capitals fails without saying why. Shown by CSS from the root's `data-capslock`, so it
 * must come after the PasswordInput, beside it. Not a description of the input: hidden,
 * it isn't read. The children are its text, "Caps Lock is on." by default: people see it,
 * so an app in another language passes its own.
 */
export function PasswordInputCapsLock({ className, children, ...props }: ComponentProps<'p'>) {
  return (
    <p data-slot="password-input-caps-lock" className={cn(styles.capsLock(), className)} {...props}>
      {children ?? 'Caps Lock is on.'}
    </p>
  );
}
