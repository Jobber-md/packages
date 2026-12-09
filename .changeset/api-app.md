---
'@jobber-space/api': patch
---

`@jobber-space/api/app`: an app of modules.

- **Modules:** `defineModule({ name, context, routes, start, stop, around })`. A module is its API's context and
  routes.
- **The app:** `defineApp({ prefix, statusCodes, translate, problem, report, limits })`. It starts its modules in order
  and stops them in reverse. A module that fails to start stops the ones already started. Each `stop` has its own time
  limit.
- **Requests:** each request gets one id, goes through every module's `around`, and reaches the module whose routes
  have its path. Every answer carries `nosniff`.
- **What a module inherits:** the app's texts, problem, report and limits, where its context gives none.
- **Paths:** the prefix is the app's alone. Two modules whose paths could be one address throw as the second joins.
- **Hooks:** `.on('request' | 'response' | 'start' | 'stop', hook)` is a module at its place. `.on('error', hook)`
  sees every unexpected error of a request, wherever it is hooked.
- **Built-in modules:** `cors()`, `health()` (`/health` and `/ready`) and `requestLog()`.
- **Fix:** routes written with one context no longer type-check where another context's are expected.
