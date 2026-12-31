import { createContext } from 'react';

import type { CheckedChangeReason, CheckedState } from '#/utils/check-control.js';
import type { Store } from '#/utils/store.js';

/** What a CheckboxGroup's checkboxes read of it. */
export type CheckboxGroupSelection = {
  value: readonly string[];
  /** Its checkboxes' values in the page's order, and those of them that are disabled. */
  children: readonly string[];
  locked: readonly string[];
  /** Its checkboxes' ids, for what the parent controls. */
  ids: string;
};

/** A CheckboxGroup, to the checkboxes in it: the state is in the store, so a press draws only those it changes. */
export type CheckboxGroupContextValue = {
  store: Store<CheckboxGroupSelection>;
  disabled: boolean;
  readOnly: boolean;
  name: string | undefined;
  form: string | undefined;
  /** The id of its Field's control, by which a checkbox tells that Field from one of its own. */
  fieldControl: string | undefined;
  parentChecked: (state: CheckboxGroupSelection) => CheckedState;
  /** Whether the group is required and nothing its form would send is checked. */
  isMissing: (state: CheckboxGroupSelection) => boolean;
  changeOne: (
    value: string,
    checked: boolean,
    reason: CheckedChangeReason,
    event: Event | undefined,
  ) => boolean;
  changeAll: (checked: boolean, reason: CheckedChangeReason, event: Event | undefined) => boolean;
  join: (element: HTMLInputElement, value: string, disabled: boolean) => () => void;
};

export const CheckboxGroupContext = createContext<CheckboxGroupContextValue | null>(null);
