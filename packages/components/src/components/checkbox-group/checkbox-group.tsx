'use client';

import * as Headless from '@ui-sdk/react/checkbox';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';

// Its controller, ui-sdk's: sets the checked values from outside.
export { createCheckboxGroupController } from '@ui-sdk/react/checkbox';
export type { CheckboxGroupController } from '@ui-sdk/react/checkbox';

type HeadlessCheckboxGroupProps = ComponentProps<typeof Headless.CheckboxGroup>;

/**
 * On ui-sdk: checkboxes sharing a name and the list of checked `value`s. The group, not each
 * checkbox, sits in a Field, or is named by a FieldSet's legend. Its `data-slot` is
 * `checkbox-group`; its look is CSS (checkbox-group.css).
 */
export function CheckboxGroup(props: Loose<HeadlessCheckboxGroupProps>) {
  return <Headless.CheckboxGroup {...defined(props)} />;
}
