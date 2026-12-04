import { inPlacePopup } from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

/*
 * What the viewer's own controls do while it opens and closes: they fade with the backdrop,
 * while the image flies. `group/image-viewer` is the popup, which ui-sdk marks.
 */
const controlsMotion = [
  'transition-opacity duration-slow ease-out',
  'group-data-starting-style/image-viewer:opacity-0 group-data-ending-style/image-viewer:opacity-0',
];

/*
 * The image grows out of its thumbnail and shrinks back into it: ImageViewerViewer measures both
 * and writes where it starts as `--ui-image-viewer-from-*` (a FLIP), the cover crop and the
 * thumbnail's corners as a clip. Without a thumbnail to fly from (opened from code, a thumbnail
 * out of view, closing while zoomed in) the variables are unset, and it fades and scales a
 * little instead, as a dialog does. Under reduced motion none of it applies (the first frame
 * would show the thumbnail's size for an instant): the image simply appears and goes.
 */
const flight = [
  'transition-[translate,scale,clip-path,opacity] duration-slow ease-out',
  '[clip-path:inset(0)]',
  'motion-safe:group-data-starting-style/image-viewer:[translate:var(--ui-image-viewer-from-translate,0_0)]',
  'motion-safe:group-data-ending-style/image-viewer:[translate:var(--ui-image-viewer-from-translate,0_0)]',
  'motion-safe:group-data-starting-style/image-viewer:[scale:var(--ui-image-viewer-from-scale,0.96)]',
  'motion-safe:group-data-ending-style/image-viewer:[scale:var(--ui-image-viewer-from-scale,0.96)]',
  'motion-safe:group-data-starting-style/image-viewer:[clip-path:var(--ui-image-viewer-from-clip,inset(0))]',
  'motion-safe:group-data-ending-style/image-viewer:[clip-path:var(--ui-image-viewer-from-clip,inset(0))]',
  'motion-safe:group-data-starting-style/image-viewer:[opacity:var(--ui-image-viewer-from-opacity,0)]',
  'motion-safe:group-data-ending-style/image-viewer:[opacity:var(--ui-image-viewer-from-opacity,0)]',
];

/*
 * The next image slides in from the side it comes from (mirrored right to left), the previous
 * one from the other; `data-direction` is set only after a step, never on opening.
 */
const step = [
  'data-direction:starting:opacity-0',
  'data-[direction=next]:starting:translate-x-8 rtl:data-[direction=next]:starting:-translate-x-8',
  'data-[direction=previous]:starting:-translate-x-8 rtl:data-[direction=previous]:starting:translate-x-8',
];

/**
 * The image viewer: thumbnails that open an image over the whole screen. The viewer is dark
 * whatever the page's scheme (`data-seed-scope` with `data-color-scheme="dark"` on its backdrop
 * and popup recomputes the theme's colours inside), as photos are best seen on black.
 */
export const imageViewerStyles = tv({
  slots: {
    // A thumbnail's button: the picture fills it and is cropped to it; its corners are a
    // variable a project may set, which the flight reads back.
    trigger: [
      '[--ui-image-viewer-thumbnail-r:var(--image-viewer-thumbnail-radius,theme(--radius-md))]',
      'relative block cursor-zoom-in overflow-hidden rounded-(--ui-image-viewer-thumbnail-r) bg-surface-muted',
      'focus-ring',
      '[&_img]:size-full [&_img]:object-cover',
      '[&_img]:transition-[scale] [&_img]:duration-normal [&_img]:ease-out hover:[&_img]:scale-103',
    ],
    backdrop: [
      'fixed inset-0 z-50 size-full bg-surface-page',
      'transition-opacity duration-slow ease-out',
      'data-ending-style:opacity-0 data-starting-style:opacity-0',
    ],
    // The whole screen, in the top layer: the bar, the stage and the caption in a column.
    // Clear of a phone's notch and home bar.
    popup: [
      'group/image-viewer fixed inset-0 z-50 flex size-full flex-col text-neutral outline-none',
      'p-safe',
      inPlacePopup,
    ],
    bar: ['flex shrink-0 items-center justify-between gap-2 px-2 py-2', controlsMotion],
    counter: 'px-2 text-sm text-neutral-muted tabular-nums',
    actions: 'flex items-center gap-1',
    // The frame the zoom pans in. It takes every gesture (`touch-none`), and a press on its
    // empty part closes the viewer, as a backdrop's would.
    stage: [
      'relative min-h-0 flex-1 touch-none overflow-clip select-none',
      'data-zoomed:cursor-grab data-zoomed:active:cursor-grabbing',
    ],
    // What the zoom moves, as large as the stage at 1 (the transform is written live).
    world: 'absolute inset-0',
    // Where the image fits: the stage less room for the arrows on the sides. A size container,
    // so the image takes its width from both sides before it has loaded.
    fit: [
      '[container-type:size] absolute inset-x-2 inset-y-0 flex items-center justify-center',
      'sm:inset-x-16',
    ],
    // As large as fits, in its own proportions (`--ui-image-viewer-ratio`), from its width and
    // height: no jump when it loads, and the flight knows where it lands. The thumbnail shows
    // under it until then (`--ui-image-viewer-placeholder`). Without them, its proportions come
    // from the thumbnail's picture or its own once loaded; until then it isn't shown.
    image: [
      'block aspect-(--ui-image-viewer-ratio,1) h-auto max-w-none',
      'w-[min(100cqw,calc(100cqh*var(--ui-image-viewer-ratio,1)))]',
      'data-sizing:opacity-0',
      'bg-(image:--ui-image-viewer-placeholder) bg-cover bg-center',
      'pointer-events-auto select-none [-webkit-user-drag:none]',
      flight,
      step,
    ],
    // Previous and next, over the stage's sides, out of the zoom's way.
    previous: ['absolute start-2 top-1/2 -translate-y-1/2 sm:start-4', controlsMotion],
    next: ['absolute end-2 top-1/2 -translate-y-1/2 sm:end-4', controlsMotion],
    caption: [
      'shrink-0 px-4 pt-2 pb-3 text-center text-sm text-pretty text-neutral-muted',
      controlsMotion,
    ],
  },
});
