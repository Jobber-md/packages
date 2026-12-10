---
'@jobber-space/components': patch
---

Dialog, AlertDialog and Drawer are drawn by nested CSS on their slots (`dialog.css`, `alert-dialog.css`, `drawer.css`), with no classes of the kit on their elements: an app's `className` sits above them by layer, and a dialog's and an alert dialog's `size` reaches the popup as `data-size`. A nested dialog's step back is `@utility nested-dialog-motion`. `dialogVariants` lists Dialog's sizes. ImageViewer's backdrop, popup and title and Command's title take slots of their own (`image-viewer-backdrop`, `image-viewer-content`, `image-viewer-title`, `command-title`), so a dialog's look doesn't reach them.
