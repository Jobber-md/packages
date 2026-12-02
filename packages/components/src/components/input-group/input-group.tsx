'use client';

import * as Sdk from '@ui-sdk/react/input';
import { createContext, use } from 'react';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { cn, mergeClass } from '#/utils/cn.js';

import { inputGroupStyles } from './input-group.styles.js';

/*
 * An input with something inside its frame: an icon, a unit, a button. On ui-sdk: the group
 * shows the input's focus, and a press on its text or icons focuses the input. Its
 * `data-slot` is `input-group` and the input's `input`, whatever a caller passes.
 *
 *   <InputGroup className="sm:w-64">
 *     <InputGroupAddon><SearchIcon aria-hidden /></InputGroupAddon>
 *     <InputGroupInput type="search" aria-label="…" />
 *     <InputGroupButton aria-label="…"><XIcon aria-hidden /></InputGroupButton>
 *   </InputGroup>
 *
 * The look goes on the group, its parts read it from there: `surface="brand"` on the brand's
 * strip, `size="lg"` for a page's own large search (`<InputGroup surface="brand" size="lg">`).
 */

type InputGroupSurface = 'page' | 'brand';
type InputGroupSize = 'md' | 'lg';

/** One set of styles per look, made once, so a group's re-render doesn't rebuild its parts'. */
const looks = {
  page: {
    md: inputGroupStyles({ surface: 'page', size: 'md' }),
    lg: inputGroupStyles({ surface: 'page', size: 'lg' }),
  },
  brand: {
    md: inputGroupStyles({ surface: 'brand', size: 'md' }),
    lg: inputGroupStyles({ surface: 'brand', size: 'lg' }),
  },
};

const InputGroupLookContext = createContext(looks.page.md);

type SdkInputGroupProps = ComponentProps<typeof Sdk.InputGroup>;

export type InputGroupProps = Loose<SdkInputGroupProps> & {
  /** Where the group sits: the page (the default) or the brand's strip. */
  surface?: InputGroupSurface | undefined;
  /** The control's height (the default), or `lg`: a page's own large search. */
  size?: InputGroupSize | undefined;
};

export function InputGroup({
  surface = 'page',
  size = 'md',
  className,
  ...props
}: InputGroupProps) {
  const styles = looks[surface][size];

  return (
    <InputGroupLookContext value={styles}>
      <Sdk.InputGroup {...defined(props)} className={mergeClass(styles.root(), className)} />
    </InputGroupLookContext>
  );
}

export function InputGroupAddon({ className, ...props }: ComponentProps<'span'>) {
  const styles = use(InputGroupLookContext);

  return (
    <span data-slot="input-group-addon" className={cn(styles.addon(), className)} {...props} />
  );
}

type SdkInputProps = ComponentProps<typeof Sdk.Input>;

export function InputGroupInput({ className, ...props }: Loose<SdkInputProps>) {
  const styles = use(InputGroupLookContext);

  return <Sdk.Input {...defined(props)} className={mergeClass(styles.input(), className)} />;
}

export function InputGroupButton({
  className,
  type = 'button',
  ...props
}: ComponentProps<'button'>) {
  const styles = use(InputGroupLookContext);

  return (
    <button
      data-slot="input-group-button"
      type={type}
      className={cn(styles.button(), className)}
      {...props}
    />
  );
}
