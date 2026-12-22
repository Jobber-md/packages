---
'@jobber-space/components': patch
---

**Breaking:** an app's theme is its own CSS. The theme's configuration and the bridge to Tailwind leave the kit; `styles.css`, `foundation.css` and `theme/<component>.css` stay and draw the same. The README, "Moving the theme's configuration to CSS", has each step, and what to copy **before** the update, while the old version can still write it.

- Gone: `@jobber-space/components/theme` with `defineTheme`, `parseTheme`, `themeToCss`, `themeToStyle`, `generateColors`, `defaultSeeds`, `contrast`, `colorTokens`, `componentTokens` and `readTokens`; the command `jobber-theme`; `tailwind.css`, `bridge.css` and `codemod/cn.config.mjs`; the optional peer dependency on `tailwindcss`.
- `theme.config.ts` becomes CSS variables: `.theme/theme.css`, as `jobber-theme` last wrote it, is that file.
- On Tailwind, import `styles.css` in place of `tailwind.css`, and name the tokens in an `@theme inline reference` of your own: the old `bridge.css`, copied, is that file. In that form a utility reads its variable on the element, so it follows the nearest `[data-color-scheme]`. A utility left without its key builds nothing, with no error.
- `cn build --config` takes a config of the app's own, with the names of its size tokens: the last `.theme/cn.config.mjs`, copied, is that file.
- `colorScheme` and `viewportThemeColor` come from `@jobber-space/components/color-scheme`, unchanged. Two more come from it under new names: `ThemeColorSync` is `BrowserBarColor`, and `themeColors.page` is `kitPageColors`, the pair itself. `viewportThemeColor` takes an app's own pair of page colours, whose type is `SchemeColors`.
- An app that computes colours at run time takes that code over: `src/theme` of 0.0.14 is the last with it.
