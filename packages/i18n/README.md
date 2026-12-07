# @jobber-space/i18n

Texts in several languages, for a project in TypeScript: a compiler that checks the texts and types their keys,
translators for the server, the browser and letters, a formatter over `Intl`, and a Turbopack loader that brings a page
only the texts its code names. ICU messages on [icu-minify](https://www.npmjs.com/package/icu-minify). No React, no Next
and no texts of its own. Part of [web-kit](https://github.com/Jobber-md/web-kit), by Jobber Space SRL; the other packages
of the kit don't need it.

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

A Next app on [`@jobber-space/i18n-next`](../i18n-next) runs none of it: its `withI18n` compiles the app's texts as
`next build`, `next typegen` and `next dev` load the config. A script of its own calls the same compiler,
`@jobber-space/i18n/compiler`: `compileMessages({ root, workspace })`, `watchMessages(…)` and `describeOwner(root)`.

An app's catalog joins the texts of every package it depends on that names `messages`, through every level, in the
workspace and in `node_modules`. A namespace comes from one package only, in every language of the project.

**Several packages, one list of languages.** A workspace names `locales` in its root's package.json, and each
package depends on the engine (one version of it: pnpm's `catalog:`). A package that needs the list in its code asks for
it with `"generateLocales": true`: `i18n-messages` writes its `src/generated/locales.ts`.

A package may stand for the engine instead: it names the languages and re-exports the engine with
`export * from '@jobber-space/i18n'` (and `./registry`, for the loader). The keys of its dependents that don't depend on
the engine themselves are added through it. `export *` and nothing less, or TypeScript doesn't merge them. Where both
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
| `/formatter`       | `createFormatter({ locale, timeZone })`                                                                                                                                                                  |
| `/loader`          | the Turbopack loader                                                                                                                                                                                     |
| `/compiler`        | `compileMessages`, `watchMessages`, `describeOwner`: what `i18n-messages` runs, for a script or a bundler's config (Node)                                                                                |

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
