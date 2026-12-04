'use client';

import * as Sdk from '@ui-sdk/react/checkbox';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';

import { checkboxGroupStyles } from './checkbox-group.styles.js';

// Its controller, ui-sdk's: sets the checked values from outside.
export { createCheckboxGroupController } from '@ui-sdk/react/checkbox';
export type { CheckboxGroupController } from '@ui-sdk/react/checkbox';

type SdkCheckboxGroupProps = ComponentProps<typeof Sdk.CheckboxGroup>;

/**
 * On ui-sdk: checkboxes sharing a name and the list of checked `value`s. The group, not each
 * checkbox, sits in a Field, or is named by a FieldSet's legend. Its `data-slot` is
 * `checkbox-group`.
 */
export function CheckboxGroup({ className, ...props }: Loose<SdkCheckboxGroupProps>) {
  return (
    <Sdk.CheckboxGroup
      {...defined(props)}
      className={mergeClass(checkboxGroupStyles(), className)}
    />
  );
}
