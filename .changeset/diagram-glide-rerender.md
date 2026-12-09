---
'@jobber-space/components': patch
---

`Diagram` with `glide`: a glide is no longer cut short when the app renders again and hands in its positions as a new object with the same places, as React does. A node already gliding when another node is handed a new place goes on from where it is drawn instead of jumping to its place.
