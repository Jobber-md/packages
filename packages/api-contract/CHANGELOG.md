# @jobber-space/api-contract

## 0.0.3

### Patch Changes

- fdc0f42: The repository is now `Jobber-md/packages` (was `Jobber-md/web-kit`): the package's homepage, issues and repository
  links point there.

## 0.0.2

### Patch Changes

- af0309f: A call's input is built per operation: a contract of a few hundred operations no longer makes
  TypeScript give up on a call ("Expression produces a union type that is too complex to
  represent").
- 8920f9c: One error body for every failure: a client's `fallback` makes the contract's error body where the server sent none (no response, an undeclared status, a proxy's page, a refused part), so `result.error` is always there; `ErrorOf<typeof api>` types it. Streams read once, by any method, never reopened: `createStreamCalls` of `/stream`, with `EventOf` for a server's events. `createHref` links to a GET without a client. A body whose schema takes `undefined` may be left out of a call. An issue keeps what its library says of it (`code`, `minimum`, `maximum`, `params`), never its `input`.

## 0.0.1

### Patch Changes

- 72b4b2f: The first version: an HTTP API described once (`contract`, `group`, responses by status, `commonResponses`, Standard Schema checks of params, query, headers and body), a typed client whose calls give a result instead of throwing (`createClient`, `unwrap`), server-sent events kept open (`createStreamClient`) and a server core for any framework (`checkRequest`, `checkResponse`, `compareRoutes`).
- 1357f1a: What the packages bring is a range now, `^1.2.3`, not an exact version: `tailwind-variants`, `cn`, `country-flag-icons`, `libphonenumber-js` and `lucide-react` (components), every `@tiptap/*` (editor), `@standard-schema/spec` (form, api-contract), `@babel/parser` and `icu-minify` (i18n). An app dedupes them with its own copies and takes a fix without a release of the kit; its lockfile still decides what it installs. ui-sdk's betas stay exact. `@jobber-space/config` takes `@jobber-space/oxlint-plugin` as `workspace:^`, the same version while on `0.0.x`.
- 0622726: Code that the kit's new type-aware lint flagged, written so its types say what it does (a store's `subscribe` as an arrow function, Next's router methods called on the router). Nothing changes for an app.
