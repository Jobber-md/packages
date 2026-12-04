---
'@jobber-space/components': patch
---

- `Button` shows a spinner while its `onClick`'s promise runs, in place of a leading icon (`spinner={false}` where the children show the wait themselves); `IconButton` shows it in place of its icon.
- `ScrollAreaScrollToEnd`: the round button that brings a `stickToEnd` scroll area (a chat, a log) back to its end, "Scroll to the end" unless named; the layout ScrollArea draws with `orientation` adds it with `stickToEnd`.
- `@jobber-space/components/preferences` re-exports `usePreference`, `createPreference` and the storages (`createLocalStorage`, `createSessionStorage`, `createCookieStorage`), so an app's own preference needs no ui-sdk import.
- `@jobber-space/components/primitive` re-exports what the kit builds its own components on: `definePrimitive`, `usePrimitive`, `createParts`, `usePart`, `createController`, `createChange`, `createRovingFocus`, `createTypeahead`, `bindPanel`.
