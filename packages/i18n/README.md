# @jobber-space/i18n

Texts in several languages, for a project in TypeScript: a compiler that checks the texts and types their keys,
translators for the server, the browser and letters, a formatter over `Intl`, and a Turbopack loader that brings a page
only the texts its code names. ICU messages on [icu-minify](https://www.npmjs.com/package/icu-minify). No React, no Next
and no texts of its own. Part of [Jobber Space packages](https://github.com/Jobber-md/packages), by Jobber Space SRL;
the other packages of the kit don't need it.

```sh
pnpm add @jobber-space/i18n
```

## Texts

A package names its folder of texts in its package.json, and the languages, the default one first. An app names where its
catalog goes too:

```json
{
  "i18n": {
    "locales": ["de", "fr"],
    "messages": "messages",
    "catalog": ".i18n"
  }
}
```

| Setting           | What                                                                       |
| ----------------- | -------------------------------------------------------------------------- |
| `locales`         | the languages, the default one first                                       |
| `messages`        | the package's folder of texts                                              |
| `catalog`         | an app's: the folder its catalog goes to                                   |
| `generateLocales` | `true` for `src/generated/locales.ts` in a package that names no `locales` |

A setting by another name, or with a value that doesn't fit, fails `i18n-messages`.

`messages/<locale>/<namespace>.json` holds the texts of the interface, a file per namespace, and
`messages/mail/<locale>.json` the letters:

```json
{ "title": "Hallo {name}", "items": "{count, plural, one {# Eintrag} other {# Einträge}}" }
```

`i18n-messages` (before the build and the type check; `--root <folder>` for another folder, `--workspace --watch` for
every package of a workspace) checks them and writes:

| File                           | What                                                             |
| ------------------------------ | ---------------------------------------------------------------- |
| `src/generated/values.ts`      | the keys and their values, added to the engine's `MessageValues` |
| `src/generated/mail-values.ts` | the same for letters, `MailMessageValues`                        |
| `src/generated/locales.ts`     | `locales`, `Locale`, `defaultLocale`, `isLocale`                 |
| `.i18n/catalogs/<locale>.json` | an app's whole catalog, for its server translator                |
| `.i18n/catalogs/index.mjs`     | every locale's catalog under its code, `{ de, fr }`              |
| `.i18n/keys/`, `.i18n/groups/` | the browser's texts, for the loader                              |

None of them goes into git. The check fails, naming the file and the key, on a text one language lacks, an empty one, a
message that doesn't parse, arguments that differ between languages, a plural case a language doesn't have, and one
it has that the message lacks, which would read as `other` ("2 файлов"). Exact cases that take all of a case's numbers
stand for it (`=1` for en's `one`, not for ru's, which has 21 too), and one case alone may be left to `other` where
`other` has no whole numbers (ru's `many` in `one {# файл} few {# файла} other {# файлов}`).

**Keys no code names.** `i18n-messages --unused` (`--workspace` for every owner) lists the keys of the owner's own
texts that no source names, its own code's or that of a package of the workspace that depends on it, under their
files, and fails if there are any; it writes nothing. A use is what the loader takes as one: a key or a group written as
a string (`'orders.statuses'`, `enumKey`'s group), a template's beginning (`` `orders.statuses.${status}` ``), a
string ending with a dot (`'errors.' + code`), and the code `codeKey` is given as a string
(`codeKey('ERRORS.ORDER_CLOSED')`). Types, property names, `dist` and `src/generated` aren't sources. A key built
whole as the code runs (`t(codeKey(error.code))`) is named by no source: a page doesn't get its text either, so its
group is written out (``t(`errors.${codeKey(error.code)}`)``).

**A pseudo-locale.** `compileMessages({ root, pseudoLocale: true })` writes an app's catalog in one more locale after
the project's, the default one's texts accented, lengthened and in brackets, their ICU as it is: `Hello {name}` is
`[Ĥééļļöö {name}]`. A text that isn't translated, and a layout that breaks with longer words, show at a glance, without
waiting for a translator. Its code is the default locale's language in the region kept for private use, `XA`
(`en-XA`, `ru-XA`), so its plurals are the language's. It is for development: `withI18n` of
[`@jobber-space/i18n-next`](../i18n-next) writes it in `next dev` (its `pseudoLocale`), and a compile without it takes it
away.

A Next app on [`@jobber-space/i18n-next`](../i18n-next) runs none of it: its `withI18n` compiles the app's texts as
`next build`, `next typegen` and `next dev` load the config. A script of its own calls the same compiler,
`@jobber-space/i18n/compiler`: `compileMessages({ root, workspace, pseudoLocale })`, `watchMessages(…)`, `unusedMessages(…)` and
`describeOwner(root)`.

An app's catalog joins the texts of every package it depends on that names `messages`, through every level, in the
workspace and in `node_modules`. A namespace comes from one package only, in every language of the project.

**Several packages, one list of languages.** A workspace names `locales` in its root's package.json, and each
package depends on the engine (one version of it: pnpm's `catalog:`). A package that needs the list in its code asks for
it with `"generateLocales": true`: `i18n-messages` writes its `src/generated/locales.ts`.

A package may stand for the engine instead: it names the languages and re-exports the engine's names
(`export { m, codeKey, … } from '@jobber-space/i18n'`, its types with `export type`, and `./registry`, for the loader).
The keys of its dependents that don't depend on the engine themselves are added through it, so `MessageValues` and
`MailMessageValues` are among the names, or TypeScript doesn't merge them. Where both
name the languages, the lists have to be the same. [`@jobber-space/i18n-next`](../i18n-next) re-exports it the same
way: the keys of a package that depends on it and not on the engine are added through it.

## Translating

```ts
import { translatorFor } from '@jobber-space/i18n/translator';

// .i18n/catalogs/<locale>.json, or all of them: .i18n/catalogs/index.mjs.
const createTranslator = translatorFor({ de, fr });
createTranslator('fr')('home.title', { name: 'Ana' });
```

| Entry              | What                                                                                                                                                                                                     |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.`                | `m()` (a text as a value, which zod takes as a message), `codeKey`, `enumKey`, `messageKey`, `issueValues`, `hasLocale`, `preferredLocale` (an `Accept-Language` header), `languageNameIn`, `capitalize` |
| `/translator`      | `translatorFor`, the server's translator over an app's catalogs                                                                                                                                          |
| `/mail-translator` | `mailTranslatorFor`, the letters'                                                                                                                                                                        |
| `/page-translator` | `pageTexts(locales)`, the browser's, over the texts the page's code names                                                                                                                                |
| `/node`            | `withLocale`, `currentLocale`, `fromCurrentLocale`: a locale per request on a Node server                                                                                                                |
| `/formatter`       | `createFormatter({ locale, timeZone })`                                                                                                                                                                  |
| `/loader`          | the Turbopack loader                                                                                                                                                                                     |
| `/compiler`        | `compileMessages`, `watchMessages`, `unusedMessages`, `describeOwner`: what `i18n-messages` runs, for a script or a bundler's config (Node)                                                              |

A key that doesn't exist, a value the text doesn't name and one it names and doesn't get fail the type check.

A value that still lacks as the code runs (`undefined`, a key built as the code runs) is an error naming the key outside
production. In production the text keeps the message as written where it lacks (`Welcome, Ana {surname}`), or is the
whole message as written where the missing value is a plural, a date or a tag (the key, in the browser, which has the
texts compiled), and `console.error` says so once per key.

`t.template(key)` (the server's and the letters' translators) is the message as written, ICU and all, for a client that
fills it itself (an audit log's entry), or `undefined` when the catalog has no such key.

A plain argument takes a string, a number or a list: `t('setup.missing', { languages: ['ru', 'en', 'ro'] })` is
`ru, en и ro` in ru, written with `Intl.ListFormat` in the message's locale. A boolean goes to a select,
`{active, select, true {Active} other {Inactive}}`, whose argument takes it as it is; in a plain argument it is an
error, as no language reads "true" in a sentence.

## A locale per request on Node

`setMessageResolver` is one function for the whole process, and a server answers requests in several languages at
once. `@jobber-space/i18n/node` keeps each request's locale through its `await`s and callbacks (`AsyncLocalStorage`),
and makes the resolver that reads it, so zod's issues and the messages made by `m()` are written in the language of the
request they belong to:

```ts
import { createServer } from 'node:http';

import { m, preferredLocale, setMessageResolver } from '@jobber-space/i18n';
import { fromCurrentLocale, withLocale } from '@jobber-space/i18n/node';
import { translatorFor } from '@jobber-space/i18n/translator';

import catalogs from '../.i18n/catalogs/index.mjs';
import { defaultLocale, locales } from './generated/locales.ts';

// Once, as the server starts.
setMessageResolver(fromCurrentLocale(translatorFor(catalogs)));

createServer((request, response) => {
  const locale = preferredLocale(locales, request.headers['accept-language']) ?? defaultLocale;

  void withLocale(locale, async () => {
    const result = await signUp.safeParseAsync(await readBody(request));

    // `issue.message` is the text in the request's language.
    response.end(JSON.stringify(result.error?.issues ?? []));
  });
});
```

A framework with middleware wraps the rest of the chain in it, the same way:

```ts
export function localeMiddleware(request: Request, response: Response, next: () => void) {
  withLocale(preferredLocale(locales, request.headers['accept-language']) ?? defaultLocale, next);
}
```

Where the framework runs the handler after the middleware has returned (a hook that only reads the request, an
interceptor), the handler's own call is what goes inside `withLocale`.

`currentLocale()` is the request's locale, for code that needs it (`createTranslator(locale)` for a text that isn't a
message). A nested `withLocale` wins inside itself. Outside any, a message stays its key and values, as with no resolver
at all, never a language guessed for it: a script, a job and the server's start-up keep the key for whoever reads it,
and a key the catalog lacks stays as it is too. `node:async_hooks` is imported by this entry alone, so a page that
imports the engine never pulls it.

## A package's own texts in Next and in Node

A package that several apps use (a shared contract, its error texts) owns its texts the same way an app does: it names
its folder, and writes its messages with `m()`, never with a translator it would have to be handed at every call.

```json
{ "name": "@acme/contracts", "i18n": { "messages": "messages" } }
```

```ts
// @acme/contracts: messages/<locale>/errors.json has "email-taken".
export const signUp = z.object({ email: z.email({ error: m('errors.email-taken') }) });
```

Every app that depends on it, in the workspace or from `node_modules`, joins its texts into its own catalog
(`i18n-messages`, or `withI18n` in a Next app), and the app's resolver writes its messages:

- **In the browser** of a Next app, `LocaleProvider` of `@jobber-space/i18n-next/client` sets the resolver, and the
  loader brings the page the package's texts its code names.
- **On a Node server,** the app sets `fromCurrentLocale(translatorFor(catalogs))` and wraps each request in
  `withLocale`, as above.

Where neither runs, a Next app's Server Action for one, the message stays its key and values, and the translator of
that code writes it: `(await getTranslations()).text(issue.message)`.

## The browser's texts

`withI18n` of `@jobber-space/i18n-next` adds the loader; without it, an app's `next.config.ts` names it:

```ts
// next.config.ts
turbopack: {
  rules: {
    '*.{js,jsx,ts,tsx}': {
      loaders: [{ loader: '@jobber-space/i18n/loader', options: { sources: [{ directory: '<the app>/.i18n' }] } }],
    },
  },
},
```

In the modules of the packages that depend on the engine (or on a package standing for it: `options.packages`, or
`forPackages([...])` of that package's own loader), a key written as a string brings its texts, and a group
(`'orders.statuses'`, or a template's beginning, `` `orders.statuses.${status}` ``) all of its own. A page carries the
texts its code names, in every language, and no others. An installed package counts only when it owns texts; it goes in
Next's `transpilePackages` too.

There is one copy of the engine in a page and in a process: the page's texts and how a message is written
(`setMessageResolver`) are its module's state. A published package that owns texts takes it as a peer dependency.
