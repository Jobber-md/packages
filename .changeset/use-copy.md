---
'@jobber-space/components': patch
---

**Breaking:** `CopyButton` is gone, and `useCopy` from `@jobber-space/components/copy` does its work for a copy button of the app's own.

- **`const { copied, copy } = useCopy({ onCopy, onError, copiedMessage })`:** `copy(text)` puts a text on the clipboard, `copied` is true for two seconds, and a screen reader hears "Copied" (`copiedMessage`). The button, its icons, its texts and its tooltip are the app's.
- **A text the server gives on the press** is passed as its promise, `onClick={() => copy(createLink())}`: Safari takes it, and the Button is pending meanwhile.
- **A failure without `onError`** is reported as uncaught; CopyButton kept it silent.
- **In place of `<CopyButton text={text} aria-label="Copy the email" />`:** `<Button variant="ghost" tone="neutral" size="sm" aria-label="Copy the email" onClick={() => copy(text)}>` with an icon that goes by `copied`. The playground's Button page has one with a text and one with an icon and a tooltip.
- **An app's CSS** on `[data-slot='copy-button']`, `[data-slot='copy-button-icon']` and `[data-copied]` finds nothing now, and `copyButton` in `Variants` goes.
