---
'@jobber-space/components': patch
---

ActionBar, AlertClose, AlertDialog, AudioPlayer, ColorPicker, CopyButton, Dialog, ImageViewer, Menu, Popover, Spinner, Toast, Tooltip and Tour carry no look of their own: an app can write it on `required.css` alone and name its variants in `Variants`, as for Button. An app on `styles.css` or `tailwind.css` looks the same.

- The buttons these parts draw themselves are no longer a Button, and have slots of their own in place of `button`: `action-bar-clear`, `alert-close`, `audio-player-speed`, `audio-player-mute`, `dialog-close-button`, `popover-close-button`, `image-viewer-close`, `tour-skip`, `tour-back`, `tour-next`. CSS of your own that reached them by `[data-slot='button']`, by `data-variant`, `data-tone` or `data-size`, or by `data-action-bar-clear`, must name the slot.
- `DialogCloseButton`, `PopoverCloseButton` and `ActionBarClear` take no `variant`, `tone`, `size`, `rounded` or `loading`, and don't wait for a promise; `AlertClose`, `TourSkip`, `TourBack` and `TourNext` still wait for one, and take no `variant`, `tone`, `size` or `rounded`. For a Button in such a place use the part with `render`, `<DialogClose render={<Button variant="outline" />}>`.
- Dialog, AlertDialog with its answers, AudioPlayer and CopyButton write a variant, a tone or a size only when given one: CSS of your own that selected a default, such as `[data-slot='dialog-content'][data-size='md']`, must allow for a part without the attribute.
- CopyButton has variants of its own, `copyButtonVariants`: an app that names Button's variants in `Variants` names CopyButton's under `copyButton` too.
- Their icons are empty `*-icon` slots which the theme draws as masks, no longer an `svg`: CSS of your own for `[data-slot='dialog-close-button'] svg` or a `.lucide-*` class must name the slot, `dialog-close-icon`. Children replace the icon in `AlertClose`, `DialogCloseButton`, `PopoverCloseButton`, `ActionBarClear` and `CopyButton`. `ToastIcon` is a `span`.
- `Spinner` is an empty `svg` drawn by the CSS: it takes an `svg`'s props, and no longer lucide's `size`, `strokeWidth` or `absoluteStrokeWidth`.
