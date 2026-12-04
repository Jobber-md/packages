# `@jobber-space/config`

The shared TypeScript, oxfmt and oxlint settings (`README.md`). The kit's root configs take them from this package's
sources (`tsconfig.base.json`, `src/oxfmt.ts`, `src/oxlint-base.ts`), so the kit and the projects that install it run
the same settings.

- **Only what every project should run.** A rule one project alone wants stays in that project's config, layered on
  top; so do the kit's own stricter ones (the root `oxlint.config.ts`). No product's names or paths.
- **A change here changes every project's lint or format on its next version:** a new rule may fail their CI. It comes
  with a changeset that says what a project has to do.
- **`src/oxlint-base.ts` imports nothing at run time:** the kit's root config loads it from source before anything is
  built. The plugin is added in `src/oxlint.ts` only.
- **`formatConfig` gives the same result for the same options:** what differs between projects is an option, not a
  copy of the config.
