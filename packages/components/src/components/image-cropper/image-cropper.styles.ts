import { tv } from '#/utils/tv.js';

export const imageCropperStyles = tv({
  slots: {
    root: 'flex w-full flex-col items-center gap-4',
    // A box fits the whole picture, at its ratio once loaded (16:9 before); a frame is sized
    // by the caller (`aspect-square w-64`). The padding keeps the handles, or the dimmed
    // picture round a frame's selection, inside it.
    viewport: [
      'isolate w-full rounded-lg bg-neutral-subtle-pressed p-3',
      'aspect-[var(--image-cropper-aspect-ratio,16/9)]',
      'data-disabled:opacity-disabled',
    ],
    // Until it loads it shows at its own size: hidden, so a large photo doesn't flash by.
    image: 'data-error:invisible data-loading:invisible',
    // The picture outside the crop is dimmed by its shadow.
    selection: [
      'border border-(--on-media) shadow-[0_0_0_100vmax_var(--backdrop)]',
      'data-[shape=circle]:rounded-full',
      'focus-ring',
    ],
    // Thirds, while a pointer drags.
    grid: [
      'opacity-0 transition-opacity duration-fast ease-out data-dragging:opacity-100',
      'data-[shape=circle]:overflow-hidden data-[shape=circle]:rounded-full',
      'before:absolute before:inset-y-0 before:right-1/3 before:left-1/3 before:border-x before:border-(--on-media)/60',
      'after:absolute after:inset-x-0 after:top-1/3 after:bottom-1/3 after:border-y after:border-(--on-media)/60',
    ],
    // Larger than they look, for a finger; the visible mark is the ::after. ui-sdk places
    // each handle at the point of its edge or corner (inline left and top, since 0.1.0-beta.9),
    // so it is centred on that point.
    handle: [
      'absolute z-10 flex size-6 -translate-1/2 items-center justify-center outline-none',
      'after:block after:rounded-full after:bg-(--on-media) after:shadow-raised',
      'focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-focus focus-visible:after:outline-solid',
      'data-[position=n]:after:h-1 data-[position=n]:after:w-5 data-[position=s]:after:h-1 data-[position=s]:after:w-5',
      'data-[position=e]:after:h-5 data-[position=e]:after:w-1 data-[position=w]:after:h-5 data-[position=w]:after:w-1',
      'data-[position=ne]:after:size-2.5 data-[position=nw]:after:size-2.5 data-[position=se]:after:size-2.5 data-[position=sw]:after:size-2.5',
    ],
    // A native range input, in the look of our Slider (track and thumb; no filled part:
    // ui-sdk doesn't give the zoom to CSS).
    zoom: [
      'h-6 w-full min-w-0 cursor-pointer appearance-none bg-transparent outline-none',
      'disabled:cursor-not-allowed disabled:opacity-disabled',
      '[&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-neutral-subtle',
      '[&::-moz-range-track]:h-1.5 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-neutral-subtle',
      '[&::-webkit-slider-thumb]:-mt-1.25 [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-surface [&::-webkit-slider-thumb]:shadow-raised',
      '[&::-moz-range-thumb]:box-border [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:bg-surface [&::-moz-range-thumb]:shadow-raised',
      'focus-visible:[&::-webkit-slider-thumb]:outline-2 focus-visible:[&::-webkit-slider-thumb]:outline-offset-2 focus-visible:[&::-webkit-slider-thumb]:outline-focus focus-visible:[&::-webkit-slider-thumb]:outline-solid',
      'focus-visible:[&::-moz-range-thumb]:outline-2 focus-visible:[&::-moz-range-thumb]:outline-offset-2 focus-visible:[&::-moz-range-thumb]:outline-focus focus-visible:[&::-moz-range-thumb]:outline-solid',
    ],
  },
});
