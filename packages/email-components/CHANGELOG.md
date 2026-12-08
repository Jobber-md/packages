# @jobber-space/email-components

## 0.0.5

### Patch Changes

- fdc0f42: The repository is now `Jobber-md/packages` (was `Jobber-md/web-kit`): the package's homepage, issues and repository
  links point there.

## 0.0.4

### Patch Changes

- 0622726: Code that the kit's new type-aware lint flagged, written so its types say what it does (a store's `subscribe` as an arrow function, Next's router methods called on the router). Nothing changes for an app.

## 0.0.3

### Patch Changes

- 8a35703: The package's page on npm leads to its own README.

## 0.0.2

### Patch Changes

- 459cd5f: No React: the parts are plain functions that return HTML (`button({ href }, 'Open')` in place of `<Button>`), `layout` gives the whole letter as a string, `Text tone="muted"` is `mutedText`, and `/render` is gone. Text is escaped and addresses are checked by `element`, which a project can use for parts of its own.

## 0.0.1

### Patch Changes

- a0d0a41: `@jobber-space/email-components`, a new package: the parts of a letter (`Layout`, `Card`, `Button`, `Code`, `Logo`…) with inline styles, in the project's colours and fonts (`createEmailComponents`), `renderHtml` (`/render`) and a page of letters for development (`/preview`).
