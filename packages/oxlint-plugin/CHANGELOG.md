# @jobber-space/oxlint-plugin

## 0.0.10

### Patch Changes

- 26a858e: `no-arbitrary-color` says to use a token of the app's own theme: `@jobber-space/components` has none now.

## 0.0.9

### Patch Changes

- c9fe69b: `client-language-name` names `useLanguageName()` of `@jobber-space/i18n-next/client`, which took the place of
  `languageName()` in `@jobber-space/i18n-next` 0.1.0.

## 0.0.8

### Patch Changes

- e5af161: IconButton is gone: a `Button` with an `aria-label` and only an icon inside is the icon button, a square as tall as a text button of its size, by its CSS (`button.css`). A corner `StatusIndicator` beside the icon keeps it square, and so does the spinner while it is pending.
  
  - `@jobber-space/components` removes the `@jobber-space/components/icon-button` entry: `IconButton`, `IconButtonSkeleton`, `iconButtonVariants` and their types, `icon-button.css`, and the `icon-button` and `icon-button-skeleton` slots. `Button` takes `rounded` (`md`, the default, or `full`), as `data-rounded`; `ButtonSkeleton` takes `square` (`data-square`) and `rounded`; `buttonVariants` lists `rounded`, and `ButtonRounded` is exported. The kit's own icon buttons (the popups' ×, `AlertClose`, `ActionBarClear`, `SidebarTrigger`, the audio player's volume, the image viewer's close) are Buttons, ghost and neutral as before, and their props types are `ButtonProps`'s. A codemod moves an app: `node node_modules/@jobber-space/components/codemod/icon-button.mjs src` rewrites the imports to `/button`, `<IconButton>` to `<Button variant="ghost" tone="neutral">` where those weren't set (Button's own defaults are solid and primary) and `<IconButtonSkeleton>` to `<ButtonSkeleton square>`, keeping `rounded`, `size` and the rest, and lists IconButton passed as a value, a re-export and a selector on the `icon-button` slot (README, "Moving off IconButton").
  - `@jobber-space/editor`'s link popover and media tools are Buttons too.
  - `@jobber-space/oxlint-plugin` has `jobber-space/button-name`, in `recommended`: a `Button` with only an icon has an `aria-label`, which replaces IconButton's required one, and a `Button` with text has none, since its CSS would read the label as an icon button's.
- f53d153: The theme's values are plain CSS, and Tailwind reads them through a generated bridge, the first step of the kit's CSS
  without Tailwind (`docs/plain-css-proposal.md`). `theme.css` is gone:
  
  - `styles/tokens.css` declares every token that isn't a colour (the radii, the controls' sizes, the type, the motion,
    the elevation, the scheme), and the keyframes; the colours stay in `themes/default.css`;
  - `styles/tokens.ts`, the manifest, names which Tailwind offers as utilities, under which key, and the selectors of
    `dark:` and `sidebar-collapsed:`;
  - `styles/bridge.css` and `codemod/cn.config.mjs` are written from it (`pnpm bridge`): `@theme inline reference`,
    each key reading the kit's variable (`rounded-md` is `border-radius: var(--radius-md)`), and the two variants.
  
  Every utility, `dark:` and `sidebar-collapsed:` give what they gave, and the playground's screenshots are the same. A
  new entry, `@jobber-space/components/tailwind.css`, is the one to import after Tailwind.
  
  What changes for an app: the radii, the controls' sizes and the type are computed where the page (`:root`) and each
  scope (`data-color-scheme`) declare them, not on every element. `--roundness`, `--density` or `--font-scale` set on an
  element without `data-color-scheme` no longer change the radii and sizes inside it (a container's padding still
  follows `--density`). Search the app's CSS and `style` props for `--roundness` and `--density`: on `:root` nothing
  changes; on another element, add `data-color-scheme` with the scheme it should have (`themeToStyle(theme, scheme)`
  takes one). `--font-family-sans` and `--font-family-mono` are read on `:root` and the scopes too.
  
  The lint rule against arbitrary colours names `tokens.css` where it named `theme.css`.

## 0.0.7

### Patch Changes

- fdc0f42: The repository is now `Jobber-md/packages` (was `Jobber-md/web-kit`): the package's homepage, issues and repository
  links point there.

## 0.0.6

### Patch Changes

- d711057: `jobber-space/no-export-all`: a module re-exports by name, `export { a } from …` and `export type { B } from …`, never
  `export * from …`; `export * as ns` is left alone. Not in `recommended`: a project turns it on.

## 0.0.5

### Patch Changes

- 74632ac: The date and time parts take their defaults from the locale, as ui-sdk does, not from one app's: `en` is no longer turned into `en-GB`, so plain English is American (`MM/DD/YYYY`, the week from Sunday, a 12-hour clock). An app that wants day before month passes `en-GB`. The calendar's first day of the week is the locale's (`weekStartsOn` still sets it), and `DateTimePicker`'s clock is the locale's (`hourCycle` on `DateTimePickerTime` sets it). `LocaleProvider` (`@jobber-space/components/locale`) gives the parts below it their locale, put once in the root layout with the request's: the server renders in it and the browser hydrates the same. A part's own `locale` still wins; without either, the page's `lang` once the page is interactive, English on the server. `locale` is now optional on `Calendar`, `DatePicker`, `DateRangePicker`, `DateTimePicker`, `DateField` and `DateTimeField`, and `DateInput`, `TimeInput`, `NumberInput`, `Slider`, `Meter`, `Progress` and `PhoneInput` read the provider too. The calendar's `labels` are optional, English by default, each overridable. `calendarLocale` (`@jobber-space/components/calendar`) and the form's `englishCalendarLabels` are gone. Comments and examples lose the words of the app the kit came from (ticket ids, the prototype, `t('…')`, other languages' text). `@jobber-space/oxlint-plugin` gets `jobber-space/no-restricted-text` (text a project keeps out of its files, by pattern; off unless configured), which keeps the kit's public packages free of them.
- 88d36b0: Types are imported and exported apart from values. `@jobber-space/oxlint-plugin` gets `jobber-space/separate-type-exports` (in `recommended`): `export type { ButtonProps }` beside `export { Button }`, never `export { Button, type ButtonProps }`. `@jobber-space/config`'s base now holds the imports the same way, for every project (`import/consistent-type-specifier-style`, `typescript/consistent-type-imports` with separate type imports), as the kit did on its own. A project on these versions runs `oxlint --fix` once: both rules fix themselves, except an export with a comment among its names, which is split by hand. The kit's packages split their own exports; what they export is unchanged.

## 0.0.4

### Patch Changes

- a9a0c4b: Three rules for a Next.js app on `@jobber-space/i18n-next`, on through the new preset `@jobber-space/oxlint-plugin/next` (not in `recommended`): `jobber-space/one-translator` (one `useTranslations()` or `getTranslations()` per function), `jobber-space/metadata-shape` (`generateMetadata`'s object over several lines, after a blank line; fixable) and `jobber-space/client-language-name` (a client component names a language through `languageName()`, the same in every browser).

## 0.0.3

No changes in this release.

## 0.0.2

No changes in this release.

## 0.0.1

### Patch Changes

- The first release: the kit's lint rules, from the monorepo where they were `repo/*`.
