---
'@jobber-space/components': patch
---

Carousel, ImageViewer, ImageCropper, AudioPlayer, ColorPicker and CopyButton draw their looks from nested CSS in
`@layer components` (`carousel.css`, `image-viewer.css`, `image-cropper.css`, `audio-player.css`, `color-picker.css`,
`copy-button.css`, imported by `theme.css`) instead of `tv` recipes, and look the same. A className passed to them is
the app's alone, and wins by layer. Their buttons are the button's look (`@utility button-look`) on their own slots,
and AlertDialog's Cancel and action take `alert-dialog-cancel` and `alert-dialog-action`, no longer the button's
classes. A carousel's `controls` and `effect` and an audio player's `size` and `appearance` reach the root as
`data-*`, defaults too; `carouselVariants` and `audioPlayerVariants` list the values. An image viewer's thumbnail takes
`image-viewer-trigger`, so a dialog's trigger look doesn't apply to it.
