'use client';

import * as Headless from '@ui-sdk/react/field';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';

type HeadlessFieldSetProps = ComponentProps<typeof Headless.FieldSet>;

/**
 * On ui-sdk: a native `<fieldset>` and its `<legend>`, so the set is named, and disabled with
 * every control in it, before scripts run. The legend stays its first child, and names a
 * CheckboxGroup or a RadioGroup inside, which needs no label of its own:
 *
 * ```tsx
 * <FieldSet>
 *   <FieldLegend>Icon</FieldLegend>
 *   <RadioGroup value={…} onValueChange={…}>…</RadioGroup>
 * </FieldSet>
 * ```
 *
 * Their `data-slot` is ui-sdk's: `field-set`, `field-legend`; their look is CSS (fieldset.css).
 */
export function FieldSet(props: Loose<HeadlessFieldSetProps>) {
  return <Headless.FieldSet {...defined(props)} />;
}

type HeadlessFieldLegendProps = ComponentProps<typeof Headless.FieldLegend>;

export function FieldLegend(props: Loose<HeadlessFieldLegendProps>) {
  return <Headless.FieldLegend {...defined(props)} />;
}
