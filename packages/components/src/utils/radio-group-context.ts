import { createContext } from 'react';

import type { Store } from '#/utils/store.js';

/** `restore`: pressed before the page was interactive, or put back by the browser after a reload. */
export type RadioGroupChangeReason =
  | 'item-press'
  | 'list-navigation'
  | 'reset'
  | 'restore'
  | 'imperative';

/** A RadioGroup, to the radios in it: the value is in the store, so a press draws only the two it changes. */
export type RadioGroupContextValue = {
  store: Store<string | null>;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  /** The name that makes its radios one group to the browser: the app's, or one of its own. */
  name: string;
  form: string | undefined;
  /** The id of its Field's control, by which a radio tells that Field from one of its own. */
  fieldControl: string | undefined;
  /** A press the browser made, by the pointer or an arrow key. */
  press: (value: string, event: Event) => void;
  restore: (value: string) => void;
};

export const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);
