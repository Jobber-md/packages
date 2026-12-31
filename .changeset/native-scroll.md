---
'@jobber-space/components': patch
---

`DialogBody`, `DrawerBody` and `CodeBlockContent` are scrolled by the browser: one element each, with no ui-sdk scroll area inside. The only script left makes it a tab stop while it holds more than it shows and nothing to focus. `ScrollArea` stays as it was.

An app has to change its CSS (README, "Moving to native scrolling"):

- A body is one `<div>` of the slot `dialog-body` or `drawer-body`; `data-dialog-body`, `data-drawer-body` and the `scroll-area-*` slots inside are gone. The padding that was on the viewport goes on the body.
- The scrollbar is the browser's (`scrollbar-width`, `scrollbar-color`).
- A body no longer writes `data-overflow-y`, `data-at-y-start` and `data-at-y-end`: a scroll-driven animation draws the line where there is more.
- A body takes a `<div>`'s props, and none of `ScrollArea`'s (`controller`, `stickToEnd`, `orientation`, a function of the state as `className`).
- A code block's scroller has a slot of its own, `code-block-scroller`, and an `aria-label` names it as a region. The page goes on scrolling under the wheel once a code block has reached its end, and over one that doesn't scroll, where Chrome held it still.
