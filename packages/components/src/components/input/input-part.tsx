'use client';

import { renderElement } from '@ui-sdk/react/primitive';

import { useTextControl } from '#/utils/text-control.js';
import type { TextControlProps } from '#/utils/text-control.js';

/** What Input does, under a slot of its own: Input itself, and the inputs other parts draw. */
export function InputPart({
  slot,
  render,
  ...props
}: TextControlProps<'input'> & { slot: string }) {
  const { props: own, state } = useTextControl<'input'>(props);

  return renderElement('input', { ...own, 'data-slot': slot }, render, state);
}
