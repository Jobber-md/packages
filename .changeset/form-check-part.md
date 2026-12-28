---
'@jobber-space/form': patch
---

`form.check(['email', 'company'])` checks a part of a form, a step's fields before the next one opens, as a submit checks them all: those paths show their errors from then on, the first wrong control takes the focus, and it is `false` until they're valid. A group's or a list's path takes all that is under it, and the fields of the other steps show nothing yet. `valid`, which waits for the last step too, is for a summary of what's left.

A refused submit takes the focus to the first wrong control on the screen, `focusFirstInvalid` too: one in a panel kept hidden (`keepMounted`) used to be chosen, which can't take it, and the focus stayed where it was.
