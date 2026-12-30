---
'@jobber-space/components': patch
'@jobber-space/editor': patch
'@jobber-space/form': patch
---

**Breaking:** the kit's theme is gone. `required.css` of each package is the only stylesheet left, and how the parts look is the app's CSS (README, "The look").

- **Gone from `@jobber-space/components`:** `styles.css`, `foundation.css`, `theme/<component>.css`, `themeVariants`, `ThemeVariants` and `kitPageColors`; with them the kit's tokens (`--bg-primary`, `--radius-md` …), the components' variables (`--button-radius` …, `--sidebar-indicator-bg` too) and the shared classes (`popup-surface`, `list-row` …).
- **Gone from `@jobber-space/editor`:** `editor.css`. Import `@jobber-space/editor/required.css`.
- **An app that wants to keep the look** copies the CSS from 0.0.28 before the update (README, "Moving off the theme"). An app that already imports `required.css` alone changes nothing.
- **What an app declares itself** and can't tell from the slots is in the README, "What a part asks of the CSS": the charts' colours and height, a tour's motion, the rule from `data-color-scheme` to `color-scheme`.
- **A horizontal chart** takes its height from the number of its rows with no rule of the app's.
- **`codemod/css.mjs` is gone:** an app from a release that old goes to 0.0.28 first.
