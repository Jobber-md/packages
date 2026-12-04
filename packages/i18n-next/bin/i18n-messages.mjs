#!/usr/bin/env node
// `i18n-messages` of the engine (@jobber-space/i18n), by this package: a package of the app that
// depends on this one alone has no command of the engine's, as only a direct dependency's
// commands are linked, and still compiles its texts before its own `tsc`.
// oxlint-disable-next-line import/no-unassigned-import -- the engine's command runs as it loads.
import '@jobber-space/i18n/compile-messages';
