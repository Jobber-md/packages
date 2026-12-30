---
'@jobber-space/components': patch
'@jobber-space/form': patch
---

**Breaking:** every part takes its variants from the app alone, in a list by `data-slot`, and a value the app doesn't name is a type error (README, "A look of your own"). `codemod/variants.mjs` does most of the move (README, "Moving to variants by slot").

- **An app on the theme** adds `interface Variants extends ThemeVariants {}`.
- **`checkVariants`** (`/check-variants`) holds an app's list to its CSS, in a test: a value with no rule, and a rule for a value nobody can write. `plain` in the list names a value that is the slot's own look and has no rule.
- **Four axes for a look:** `variant`, `tone`, `size` and `layout`. `kind` of a table's cells, `surface`, `underline`, `focus`, `effect` and `highlight` are `variant`; `align` of a Card and a Message, `orientation` of a Field and a DataList, `controls`, `overflow` and `placement` are `layout`; `weight` of a DiagramEdge is `size`. The attributes in CSS go by the same names.
- **Tones by part:** a part's own `tone` list replaces the one for every part, on any part that takes a tone.
- **The look without a value has no name:** `size="md"`, `variant="outline"` of a Card and the like are gone.
- **No look, so props of their own:** `compact` of an AudioPlayer, in place of `size`, and any length for `maxHeight` of a CodeBlockContent.
- **Gone:** `rounded` of Button and ButtonSkeleton and `radius` of IconTile (a `className`), and the `<name>Variants` lists of looks (`themeVariants`, from `/variants`).
