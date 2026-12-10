---
'@jobber-space/api': patch
---

A contract says what both sides know, and no more: `meta` and `defineMeta` are gone. Breaking:

- **No `meta`.** An operation has no `meta`, an `Entry` none, and `defineMeta`, `Definers`, `KnownMeta` and `Meta`
  are no longer exported. What a route runs on the server (who may call, the roles it needs, a rate) is said at the
  route, by its server's macros: `.get('/health', { auth: false }, handler)`, not `meta: { public: true }`.
- **`defineApp()` takes no type argument,** and its hooks no `entry.meta`: `App`, `Module`, `AppHooks` and the hook
  events are no longer generic. A hook's rule reads the operation's address, method or path; a rule of one route is a
  macro.
