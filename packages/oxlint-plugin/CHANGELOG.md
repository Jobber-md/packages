# @jobber-space/oxlint-plugin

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
