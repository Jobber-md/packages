---
'@jobber-space/components': patch
'@jobber-space/editor': patch
'@jobber-space/oxlint-plugin': patch
---

IconButton is gone: a `Button` with an `aria-label` and only an icon inside is the icon button, a square as tall as a text button of its size, by its CSS (`button.css`). A corner `StatusIndicator` beside the icon keeps it square, and so does the spinner while it is pending.

- `@jobber-space/components` removes the `@jobber-space/components/icon-button` entry: `IconButton`, `IconButtonSkeleton`, `iconButtonVariants` and their types, `icon-button.css`, and the `icon-button` and `icon-button-skeleton` slots. `Button` takes `rounded` (`md`, the default, or `full`), as `data-rounded`; `ButtonSkeleton` takes `square` (`data-square`) and `rounded`; `buttonVariants` lists `rounded`, and `ButtonRounded` is exported. The kit's own icon buttons (the popups' ×, `AlertClose`, `ActionBarClear`, `SidebarTrigger`, the audio player's volume, the image viewer's close) are Buttons, ghost and neutral as before, and their props types are `ButtonProps`'s. A codemod moves an app: `node node_modules/@jobber-space/components/codemod/icon-button.mjs src` rewrites the imports to `/button`, `<IconButton>` to `<Button variant="ghost" tone="neutral">` where those weren't set (Button's own defaults are solid and primary) and `<IconButtonSkeleton>` to `<ButtonSkeleton square>`, keeping `rounded`, `size` and the rest, and lists IconButton passed as a value, a re-export and a selector on the `icon-button` slot (README, "Moving off IconButton").
- `@jobber-space/editor`'s link popover and media tools are Buttons too.
- `@jobber-space/oxlint-plugin` has `jobber-space/button-name`, in `recommended`: a `Button` with only an icon has an `aria-label`, which replaces IconButton's required one, and a `Button` with text has none, since its CSS would read the label as an icon button's.
