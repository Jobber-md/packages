---
'@jobber-space/components': patch
---

`@jobber-space/components/theme` gets the theme at run time, plain functions and data that run on the server too:
`colorTokens` (every colour token an app may set, with its group, inputs, contrast pairs and level), `parseTheme` (known
tokens and colour values only), `themeToCss` (a `:root` block and a block per scheme, outside layers), `themeToStyle`
(one scheme's variables for a `data-seed-scope` preview), `contrast` (APCA Lc) and `readTokens` (the colours the
browser computed).
