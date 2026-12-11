'use client';

import * as Sdk from '@ui-sdk/react/dialog';
import { usePart, usePrimitive } from '@ui-sdk/react/primitive';
import type { PartProps, PrimitiveHandle } from '@ui-sdk/react/primitive';
import { ChevronLeftIcon, ChevronRightIcon, XIcon, ZoomInIcon, ZoomOutIcon } from 'lucide-react';
import {
  createContext,
  use,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import type { ComponentProps, CSSProperties, ReactNode, RefObject } from 'react';

import { IconButton } from '#/components/icon-button/icon-button.js';
import { iconButtonStyles } from '#/components/icon-button/icon-button.styles.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { withSlot } from '#/sdk/with-slot.js';
import { cn, mergeClass } from '#/utils/cn.js';

import { imageViewer } from './image-viewer.core.js';
import type { ImageViewerController, ImageViewerOptions } from './image-viewer.core.js';
import { imageViewerStyles } from './image-viewer.styles.js';

const styles = imageViewerStyles();

type Handle = PrimitiveHandle<typeof imageViewer>;

/* The bar's buttons: the plain ones; previous and next: solid and round over the image. */
const barLook = iconButtonStyles({ variant: 'ghost', tone: 'neutral' });
const stepLook = iconButtonStyles({
  variant: 'solid',
  tone: 'primary',
  size: 'lg',
  rounded: 'full',
});

/** An image the viewer shows, at full size. */
export interface ImageViewerImage {
  src: string;
  srcSet?: string | undefined;
  sizes?: string | undefined;
  /** What it shows, for a screen reader; the viewer has no other name for it. */
  alt: string;
  /**
   * Its own size in pixels, or any two numbers in its proportions: the viewer lays it out
   * from them before it has loaded, so it doesn't jump and grows from its thumbnail exactly.
   * Unknown (a person's upload), leave them out: the viewer takes the proportions of the
   * thumbnail's picture, else the image's own once it has loaded.
   */
  width?: number | undefined;
  height?: number | undefined;
  /** Shown under it in the viewer. */
  caption?: ReactNode;
}

type SdkDialogProps = ComponentProps<typeof Sdk.Dialog>;

type DialogPropsTaken = Loose<
  Pick<SdkDialogProps, 'open' | 'defaultOpen' | 'onOpenChange' | 'onOpenChangeComplete'>
> & { controller?: SdkDialogProps['controller'] | undefined };

/** What the viewer says: English by default, the app's own words in another language. */
interface ImageViewerTexts {
  /** The viewer's name, for a screen reader. */
  label?: string | undefined;
  closeLabel?: string | undefined;
  previousLabel?: string | undefined;
  nextLabel?: string | undefined;
  zoomInLabel?: string | undefined;
  zoomOutLabel?: string | undefined;
  /** Where it is in the group, shown and said on every step: "2 of 5" by default. */
  counter?: ((index: number, count: number) => string) | undefined;
  /** What a screen reader hears after a zoom: "Zoom 150%" by default. */
  zoomMessage?: ((zoom: number) => string) | undefined;
}

export interface ImageViewerProps extends DialogPropsTaken, ImageViewerTexts {
  images: readonly ImageViewerImage[];
  /** The thumbnails, each a `ImageViewerTrigger`, laid out as the page needs. */
  children?: ReactNode;
  /**
   * The image on show while it is open, when the page holds it (an address that names it):
   * with `onIndexChange`. Left out, it opens on the thumbnail pressed and steps by itself.
   */
  index?: number | undefined;
  /** After each step to another image, with why: an arrow, a key, a swipe, code or an agent. */
  onIndexChange?: ImageViewerOptions['onIndexChange'];
  /**
   * Buttons of the app's own in the bar, before the zoom (download, share, delete), for the
   * image on show: `(index) => <IconButton aria-label="Download" … />`. Its own handlers;
   * the viewer stays open unless one closes it.
   */
  actions?: ((index: number) => ReactNode) | undefined;
  /** The viewer's colours: `dark` (the default, a photo's dark room) or `light`. */
  colorScheme?: 'dark' | 'light' | undefined;
  /**
   * Steps and zooms the open viewer from code (`createImageViewerController`): `show`,
   * `next`, `previous`, `first`, `last`, `zoomIn`, `zoomOut`, `resetZoom`. The dialog's own
   * `controller` opens and closes it.
   */
  viewer?: ImageViewerController | undefined;
  /** Next on the last image goes to the first, and back. */
  loop?: boolean | undefined;
  /** How far in the zoom goes, 4× by default; 1 turns it off. */
  maxZoom?: number | undefined;
}

/* The group's id, the same for its life, which the viewer finds the thumbnails by. */
const ImageViewerGroup = createContext<string | null>(null);

const thumbnailOf = (group: string, index: number) =>
  document.querySelector<HTMLElement>(
    `[data-image-viewer="${CSS.escape(group)}"][data-image-viewer-index="${String(index)}"]`,
  );

/**
 * Images that open over the whole screen from their thumbnails, on ui-sdk's dialog: the image
 * grows out of the thumbnail pressed, and shrinks back into the one of the image shown when it
 * closes. With several, the arrows and ← → (Home, End) step through them, a swipe too, and a
 * counter says where it is; the zoom is ui-sdk's canvas viewport (image-viewer.core.ts): the
 * buttons, + − 0, Ctrl or ⌘ with the wheel, a pinch, a double click, and a drag pans.
 *
 * It closes with Escape, the close button or a press beside the image, and focus returns to
 * the thumbnail of the image shown. Under reduced motion it opens and closes at once.
 *
 * ```tsx
 * <ImageViewer images={photos}>
 *   {photos.map((photo, index) => (
 *     <ImageViewerTrigger key={photo.src} index={index} className="aspect-square">
 *       <img src={photo.thumbnail} alt={photo.alt} />
 *     </ImageViewerTrigger>
 *   ))}
 * </ImageViewer>
 * ```
 *
 * Opened from elsewhere: `controller={dialog}` and `dialog.open({ payload: 2 })`, the payload
 * being the image's index. Each image takes its `width` and `height`, or numbers in its
 * proportions; without them the viewer finds its proportions itself.
 *
 * Its primitive (image-viewer.core.ts, `imageViewer`) does the steps, the keys, the swipe and
 * the zoom without React, and is what `viewer` (`createImageViewerController`) and an agent
 * call while it is open: `show`, `next`, `previous`, `first`, `last`, `zoomIn`, `zoomOut`,
 * `resetZoom`. The stage is a group named by `label`.
 */
export function ImageViewer({
  images,
  children,
  index,
  onIndexChange,
  actions,
  colorScheme = 'dark',
  loop = false,
  maxZoom = 4,
  label = 'Image viewer',
  closeLabel = 'Close',
  previousLabel = 'Previous image',
  nextLabel = 'Next image',
  zoomInLabel = 'Zoom in',
  zoomOutLabel = 'Zoom out',
  counter = (shown, count) => `${String(shown + 1)} of ${String(count)}`,
  zoomMessage,
  controller,
  viewer,
  ...props
}: ImageViewerProps) {
  const group = useId();
  const [own] = useState(() => Sdk.createDialogController());
  const dialog = controller ?? own;
  // The image on show, for where focus goes back to when it closes.
  const shownRef = useRef(0);

  return (
    <ImageViewerGroup value={group}>
      <Sdk.Dialog {...defined(props)} controller={dialog}>
        {children}
        {/* Slots of its own, not the dialog's: dialog.css draws `dialog-backdrop` and `dialog-content`. */}
        <Sdk.DialogBackdrop
          render={withSlot('image-viewer-backdrop', 'div', undefined)}
          className={styles.backdrop()}
          data-seed-scope=""
          data-color-scheme={colorScheme}
        />
        <Sdk.DialogContent
          render={withSlot('image-viewer-content', 'div', undefined)}
          className={styles.popup()}
          data-seed-scope=""
          data-color-scheme={colorScheme}
          initialFocus="content"
          finalFocus={() => thumbnailOf(group, shownRef.current)}
        >
          {(state) => (
            <ImageViewerContent
              images={images}
              start={typeof state.payload === 'number' ? state.payload : 0}
              group={group}
              shownRef={shownRef}
              close={(event) => dialog.close({ reason: 'outside-press', event })}
              index={index}
              onIndexChange={onIndexChange}
              actions={actions}
              viewer={viewer}
              loop={loop}
              maxZoom={maxZoom}
              texts={{
                label,
                closeLabel,
                previousLabel,
                nextLabel,
                zoomInLabel,
                zoomOutLabel,
                counter,
                zoomMessage,
              }}
            />
          )}
        </Sdk.DialogContent>
      </Sdk.Dialog>
    </ImageViewerGroup>
  );
}

export type ImageViewerTriggerProps = Loose<
  Omit<ComponentProps<typeof Sdk.DialogTrigger>, 'payload'>
> & {
  /** Which of the `images` it opens. */
  index: number;
};

/**
 * A thumbnail that opens its image: a button around an `<img>`, which fills it and is
 * cropped to it, and whose `alt` names it. Give it its size (`className="aspect-square"`,
 * `size-24`); the image grows out of its box.
 */
export function ImageViewerTrigger({ index, className, ...props }: ImageViewerTriggerProps) {
  const group = use(ImageViewerGroup);

  if (group === null) {
    throw new Error('ImageViewerTrigger goes inside a ImageViewer.');
  }

  return (
    <Sdk.DialogTrigger
      {...defined(props)}
      payload={index}
      data-image-viewer={group}
      data-image-viewer-index={index}
      className={mergeClass(styles.trigger(), className)}
    />
  );
}

interface ImageViewerContentProps {
  images: readonly ImageViewerImage[];
  start: number;
  group: string;
  shownRef: RefObject<number>;
  close: (event: Event) => void;
  index: number | undefined;
  onIndexChange: ImageViewerOptions['onIndexChange'];
  actions: ((index: number) => ReactNode) | undefined;
  viewer: ImageViewerController | undefined;
  loop: boolean;
  maxZoom: number;
  texts: {
    [Key in Exclude<keyof ImageViewerTexts, 'zoomMessage'>]-?: NonNullable<ImageViewerTexts[Key]>;
  } & Pick<ImageViewerTexts, 'zoomMessage'>;
}

const flightProperties = [
  '--ui-image-viewer-from-translate',
  '--ui-image-viewer-from-scale',
  '--ui-image-viewer-from-clip',
  '--ui-image-viewer-from-opacity',
];

/*
 * Writes where the image flies from and to: the thumbnail's box against the image's own, laid
 * out (untransformed) at the centre of `fit`. The image covers the thumbnail as its `<img>`
 * does (`object-cover`), clipped to it with its corners. Without a thumbnail in view the
 * variables go, and the image fades instead.
 */
function placeFlight(image: HTMLImageElement, fit: HTMLElement, thumbnail: HTMLElement | null) {
  const { style } = image;
  const from = thumbnail?.getBoundingClientRect();
  const box = fit.getBoundingClientRect();
  const width = image.offsetWidth;
  const height = image.offsetHeight;
  const view = image.ownerDocument.documentElement;

  const inView =
    from !== undefined &&
    from.width > 0 &&
    from.height > 0 &&
    from.bottom > 0 &&
    from.right > 0 &&
    from.top < view.clientHeight &&
    from.left < view.clientWidth;

  if (!thumbnail || !inView || width === 0 || height === 0) {
    for (const property of flightProperties) {
      style.removeProperty(property);
    }

    return;
  }

  const scale = Math.max(from.width / width, from.height / height);
  const x = from.left + from.width / 2 - (box.left + box.width / 2);
  const y = from.top + from.height / 2 - (box.top + box.height / 2);
  const insetX = (width - from.width / scale) / 2;
  const insetY = (height - from.height / scale) / 2;
  const radius = Number.parseFloat(getComputedStyle(thumbnail).borderTopLeftRadius) || 0;

  style.setProperty('--ui-image-viewer-from-translate', `${String(x)}px ${String(y)}px`);
  style.setProperty('--ui-image-viewer-from-scale', String(scale));
  style.setProperty(
    '--ui-image-viewer-from-clip',
    `inset(${String(insetY)}px ${String(insetX)}px round ${String(radius / scale)}px)`,
  );
  style.setProperty('--ui-image-viewer-from-opacity', '1');
}

/*
 * Until the image has loaded, its thumbnail (already in the page) shows under it, stretched to
 * its box, so the flight never shows an empty frame.
 */
function placePlaceholder(image: HTMLImageElement, thumbnail: HTMLElement | null) {
  const source = thumbnail?.querySelector('img')?.currentSrc;

  if (source && !(image.complete && image.naturalWidth > 0)) {
    image.style.setProperty('--ui-image-viewer-placeholder', `url(${JSON.stringify(source)})`);
  } else {
    image.style.removeProperty('--ui-image-viewer-placeholder');
  }
}

/* The viewer, mounted while the dialog is open: its primitive, handed to each part. */
function ImageViewerContent({
  images,
  start,
  group,
  shownRef,
  close,
  index,
  onIndexChange,
  actions,
  viewer,
  loop,
  maxZoom,
  texts,
}: ImageViewerContentProps) {
  const handle = usePrimitive(imageViewer, {
    images,
    index,
    defaultIndex: start,
    onIndexChange,
    loop,
    maxZoom,
    zoomMessage: texts.zoomMessage,
    onClose: close,
    controller: viewer,
  });

  return (
    <>
      <Sdk.DialogTitle render={withSlot('image-viewer-title', 'h2', undefined)} className="sr-only">
        {texts.label}
      </Sdk.DialogTitle>
      <div className={styles.bar()}>
        <ImageViewerCounter handle={handle} counter={texts.counter} />
        <div className={styles.actions()}>
          {actions ? <ImageViewerActions handle={handle} actions={actions} /> : null}
          <ImageViewerButton
            handle={handle}
            slot="zoomOut"
            label={texts.zoomOutLabel}
            className={barLook}
          >
            <ZoomOutIcon aria-hidden />
          </ImageViewerButton>
          <ImageViewerButton
            handle={handle}
            slot="zoomIn"
            label={texts.zoomInLabel}
            className={barLook}
          >
            <ZoomInIcon aria-hidden />
          </ImageViewerButton>
          <Sdk.DialogClose render={<IconButton aria-label={texts.closeLabel} />}>
            <XIcon aria-hidden />
          </Sdk.DialogClose>
        </div>
      </div>
      <ImageViewerStage
        handle={handle}
        images={images}
        group={group}
        shownRef={shownRef}
        label={texts.label}
      />
      <ImageViewerButton
        handle={handle}
        slot="previous"
        label={texts.previousLabel}
        className={cn(stepLook, styles.previous())}
      >
        <ChevronLeftIcon aria-hidden className="rtl:-scale-x-100" />
      </ImageViewerButton>
      <ImageViewerButton
        handle={handle}
        slot="next"
        label={texts.nextLabel}
        className={cn(stepLook, styles.next())}
      >
        <ChevronRightIcon aria-hidden className="rtl:-scale-x-100" />
      </ImageViewerButton>
      <ImageViewerCaption handle={handle} images={images} />
    </>
  );
}

/* The app's own buttons, for the image on show: they follow each step. */
function ImageViewerActions({
  handle,
  actions,
}: {
  handle: Handle;
  actions: (index: number) => ReactNode;
}) {
  const shown = useSyncExternalStore(
    handle.instance.subscribe,
    handle.api.getIndex,
    handle.api.getIndex,
  );

  return actions(shown);
}

/* "2 of 5", said on every step; nothing with one image. */
function ImageViewerCounter({
  handle,
  counter,
}: {
  handle: Handle;
  counter: (index: number, count: number) => string;
}) {
  return usePart(
    handle,
    'counter',
    {},
    {
      className: styles.counter(),
      children: (state) => (state.count > 1 ? counter(state.index, state.count) : null),
    },
    'p',
  );
}

/* One of the viewer's buttons: its state (disabled at an end) and its press are the primitive's. */
function ImageViewerButton({
  handle,
  slot,
  label,
  className,
  children,
}: {
  handle: Handle;
  slot: 'previous' | 'next' | 'zoomIn' | 'zoomOut';
  label: string;
  className: string;
  children: ReactNode;
}) {
  return usePart(handle, slot, {}, { 'aria-label': label, className, children }, 'button');
}

function ImageViewerCaption({
  handle,
  images,
}: {
  handle: Handle;
  images: readonly ImageViewerImage[];
}) {
  return usePart(
    handle,
    'caption',
    {},
    { className: styles.caption(), children: (state) => images[state.index]?.caption },
    'div',
  );
}

/* The stage, the primitive's root: the frame the zoom pans in, a press beside the image closes. */
function ImageViewerStage({
  handle,
  images,
  group,
  shownRef,
  label,
}: {
  handle: Handle;
  images: readonly ImageViewerImage[];
  group: string;
  shownRef: RefObject<number>;
  label: string;
}) {
  return usePart(
    handle,
    'root',
    {},
    {
      'aria-label': label,
      className: styles.stage(),
      children: (state) => (
        <ImageViewerWorld>
          <ImageViewerPicture
            images={images}
            index={state.index}
            zoomed={state.zoomed}
            group={group}
            shownRef={shownRef}
          />
        </ImageViewerWorld>
      ),
    },
    'div',
  );
}

/* What the zoom moves: its transform is written straight to it as the image pans. */
function ImageViewerWorld(props: PartProps<'div'>) {
  return usePart(imageViewer, 'world', {}, { ...props, className: styles.world() }, 'div');
}

/*
 * The image on show in the box it fits, and its flight from and back to its thumbnail: measured
 * here, in React, as it needs the layout.
 */
function ImageViewerPicture({
  images,
  index,
  zoomed,
  group,
  shownRef,
}: {
  images: readonly ImageViewerImage[];
  index: number;
  zoomed: boolean;
  group: string;
  shownRef: RefObject<number>;
}) {
  const imageRef = useRef<HTMLImageElement>(null);
  const fitRef = useRef<HTMLDivElement>(null);
  const image = images[index];
  // Its proportions when given; without them the viewer finds them (sizeImage) on the element.
  const ratio = image?.width && image.height ? image.width / image.height : null;

  // The image on show, for where focus goes back to when it closes.
  useLayoutEffect(() => {
    shownRef.current = index;
  }, [index, shownRef]);

  // Where the image flies from and back to: measured on opening, on a step, on a zoom and as
  // the window resizes, so it is ready before closing starts. Written once the close has begun,
  // a new value would replace the very transitions ui-sdk waits for, and the viewer would vanish
  // at once. Zoomed in (the stage's box is scaled) the variables go, and it fades out instead.
  useLayoutEffect(() => {
    const element = imageRef.current;
    const fit = fitRef.current;

    if (!element || !fit) {
      return;
    }

    const thumbnail = thumbnailOf(group, index);

    // No size given: the thumbnail's picture, already in the page, has the proportions.
    if (ratio === null) {
      sizeImage(element, thumbnail?.querySelector('img') ?? null);
    }

    const place = () => placeFlight(element, fit, zoomed ? null : thumbnail);
    const view = element.ownerDocument.defaultView;

    placePlaceholder(element, thumbnail);
    view?.addEventListener('resize', place);

    // While the popup is still being shown it has no size yet: measure once it has, before
    // the first frame is painted and ui-sdk lifts `data-starting-style`.
    let frame = 0;

    if (fit.offsetWidth > 0) {
      place();
    } else {
      frame = requestAnimationFrame(place);
    }

    return () => {
      cancelAnimationFrame(frame);
      view?.removeEventListener('resize', place);
    };
  }, [group, index, zoomed, ratio]);

  return (
    <div ref={fitRef} className={styles.fit()}>
      {image && (
        <ImageViewerImg
          key={index}
          ref={imageRef}
          src={image.src}
          {...(image.srcSet && { srcSet: image.srcSet })}
          {...(image.sizes && { sizes: image.sizes })}
          alt={image.alt}
          {...(image.width && image.height && { width: image.width, height: image.height })}
          decoding="async"
          data-sizing={ratio === null ? '' : undefined}
          className={styles.image()}
          style={(ratio === null ? {} : { '--ui-image-viewer-ratio': ratio }) as CSSProperties}
          onLoad={(event) => {
            const loaded = event.currentTarget;

            loaded.style.removeProperty('--ui-image-viewer-placeholder');

            // Still without proportions: the image's own, now that it has them, and the
            // flight back measured again for its new box.
            if (ratio === null && sizeImage(loaded, loaded) && fitRef.current) {
              placeFlight(loaded, fitRef.current, zoomed ? null : thumbnailOf(group, index));
            }
          }}
        />
      )}
    </div>
  );
}

/*
 * Gives an image without a size the proportions of `picture` (its thumbnail's, or itself once
 * loaded) and shows it: in the DOM, as the flight's place is, not in React's state. Whether
 * it had any to give.
 */
function sizeImage(image: HTMLImageElement, picture: HTMLImageElement | null) {
  if (!image.hasAttribute('data-sizing')) {
    return false;
  }

  if (!picture || picture.naturalWidth === 0 || picture.naturalHeight === 0) {
    return false;
  }

  image.style.setProperty(
    '--ui-image-viewer-ratio',
    String(picture.naturalWidth / picture.naturalHeight),
  );
  image.removeAttribute('data-sizing');

  return true;
}

/* The `<img>`, the primitive's: its direction of travel, and the press on it that doesn't close. */
function ImageViewerImg(props: PartProps<'img'>) {
  return usePart(imageViewer, 'image', {}, props, 'img');
}
