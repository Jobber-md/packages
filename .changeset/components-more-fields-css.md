---
'@jobber-space/components': patch
---

NumberInput, PasswordInput and OTPInput draw their look from CSS in `@layer components` (`theme.css` brings it), by
`data-size` (on NumberInputGroup and PasswordInput's root) and ui-sdk's states, and add no classes of their own: a
`className` on any of their parts reaches the element as it is. PasswordInputToggle is a ghost icon button by the
button's contract (`--button-bg`, `--button-fg` …), so an app recolours it the way it does a button.
`numberInputVariants` and `passwordInputVariants` list the sizes.
