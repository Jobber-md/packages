---
'@jobber-space/components': patch
---

A command copies the kit's look into an app, to be the app's own: `node node_modules/@jobber-space/components/codemod/copy-look.mjs src --out src/look` (README, "A copy of the kit's look"). It takes the CSS of the components the app uses, the form's and the editor's with them, on the tokens and the shared classes, and writes the names of their variants into `variants.ts`. The app looks as before, and imports only `required.css` of the kit's.
