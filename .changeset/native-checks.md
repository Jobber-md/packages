---
'@jobber-space/components': patch
'@jobber-space/form': patch
---

`Checkbox`, `Switch` and `Radio` are native `<input>`s with no ui-sdk part behind them, and so are `CheckboxGroup` and `RadioGroup`: less than half the code in the page, and a mount several times faster. A checkbox keeps its three states (`true`, `false`, `"indeterminate"`), and `onCheckedChange`, `onValueChange`, `details.cancel()`, the controllers and the `data-*` of the state stay as they were.

An app has to change (README, "Moving to native checkboxes, switches and radios"; `codemod/native-checks.mjs` does most of it):

- An input holds no children: `CheckboxIndicator`, `RadioIndicator` and `SwitchThumb` are gone, and the tick, the dash, the dot and the thumb are the input's `::before` in the app's CSS, with `appearance: none` on the input. An icon in a `Radio` goes beside it, in a `<label>` around the two.
- The slots `checkbox-indicator`, `checkbox-check`, `checkbox-dash`, `radio-indicator` and `switch-thumb` are gone, and the elements write no `aria-checked`, nor `role` on a checkbox or a radio.
- A `ref` is an `HTMLInputElement`, and `render` gets an input's props.
- A press fires the browser's own `input` and `change` even when `details.cancel()` keeps the state.
- `createCheckboxController`, `createCheckboxGroupController`, `createSwitchController` and `createRadioGroupController` are the kit's own: one made by ui-sdk no longer drives these, and one whose control has left the page answers `false`.
- ui-sdk's `debug`, `details.source` and its agent tools no longer cover them.

What is pressed before the page is interactive is kept, and announced with the reason `restore`. `CheckboxField` and `SwitchField` render them so.
