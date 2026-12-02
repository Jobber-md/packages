'use client';

import * as Sdk from '@ui-sdk/react/field';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';

import { fieldsetStyles } from './fieldset.styles.js';

const styles = fieldsetStyles();

type SdkFieldSetProps = ComponentProps<typeof Sdk.FieldSet>;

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
 * Their `data-slot` is ui-sdk's: `field-set`, `field-legend`.
 */
export function FieldSet({ className, ...props }: Loose<SdkFieldSetProps>) {
  return <Sdk.FieldSet {...defined(props)} className={mergeClass(styles.root(), className)} />;
}

type SdkFieldLegendProps = ComponentProps<typeof Sdk.FieldLegend>;

export function FieldLegend({ className, ...props }: Loose<SdkFieldLegendProps>) {
  return <Sdk.FieldLegend {...defined(props)} className={mergeClass(styles.legend(), className)} />;
}
