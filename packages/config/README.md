# @jobber-space/config

Shared settings for projects built with the [Jobber Space packages](https://github.com/Jobber-md/packages), by Jobber
Space SRL: a strict TypeScript base, one formatting for [oxfmt](https://oxc.rs/docs/guide/usage/formatter) and lint
rules for [oxlint](https://oxc.rs/docs/guide/usage/linter) with the kit's plugin. The kit uses them itself.

```sh
pnpm add -D @jobber-space/config
```

`oxfmt`, `oxlint` and `typescript` are optional peers: install those you use.

## TypeScript

```jsonc
// tsconfig.json
{
  "extends": "@jobber-space/config/tsconfig.json",
  "compilerOptions": { "rootDir": "src", "outDir": "dist" },
  "include": ["src"],
}
```

ES2024, `nodenext` modules, `strict` and more (`exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`,
`verbatimModuleSyntax`, `erasableSyntaxOnly`), declarations and source maps. A project overrides `lib`, `module` or `jsx`
as it needs.

## oxfmt

```ts
import { defineConfig } from 'oxfmt';

// oxfmt.config.ts
import { formatConfig } from '@jobber-space/config/oxfmt';

export default defineConfig(
  formatConfig({
    // The project's own packages: a group of their own, between npm's and the file's own.
    workspace: ['@acme/**'],
    // Side-effect imports that stand first, alone.
    first: ['server-only'],
    ignorePatterns: ['**/generated/**'],
  }),
);
```

100 columns, single quotes, trailing commas, imports sorted in groups (builtin, npm, the project's packages, its own
paths, relatives; a stylesheet last), `package.json` sorted. oxfmt has no `extends`: a config in a subfolder spreads
the root one and adds its own options, such as `sortTailwindcss`.

## oxlint

```ts
import { defineConfig } from 'oxlint';

// oxlint.config.ts
import base from '@jobber-space/config/oxlint';

export default defineConfig({
  ...base,
  rules: { ...base.rules, 'no-console': 'warn' },
});
```

| Entry                              | What                                                                                       |
| ---------------------------------- | ------------------------------------------------------------------------------------------ |
| `@jobber-space/config/oxlint`      | The base with `@jobber-space/oxlint-plugin` and its recommended rules: for apps on the kit |
| `@jobber-space/config/oxlint-base` | `lintBase`, the rules without the plugin: for a project with no kit components             |

Both export `recipeImportPatterns` and `devAgentImportPatterns` too: an app that sets its own `no-restricted-imports`
patterns repeats them beside its own. Merging is explicit, by spreading, rather than `extends`.

## License

MIT
