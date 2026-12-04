'use client';

import { isRTL } from '@ui-sdk/core';
import * as Sdk from '@ui-sdk/react/dialog';
import { usePart, usePrimitive } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import { ChevronLeftIcon, ChevronRightIcon, XIcon, ZoomInIcon, ZoomOutIcon } from 'lucide-react';
import {
  createContext,
  use,
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import type { ComponentProps, CSSProperties, ReactNode, RefObject } from 'react';

import { IconButton } from '#/components/icon-button/icon-button.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';

import { imageViewerZoom } from './image-viewer.core.js';
import { imageViewerStyles } from './image-viewer.styles.js';

const styles = imageViewerStyles();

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
   */
  width: number;
  height: number;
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
  /** After each step to another image. */
  onIndexChange?: ((index: number) => void) | undefined;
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
 * proportions.
 */
export function ImageViewer({
  images,
  children,
  onIndexChange,
  loop = false,
  maxZoom = 4,
  label = 'Image viewer',
  closeLabel = 'Close',
  previousLabel = 'Previous image',
  nextLabel = 'Next image',
  zoomInLabel = 'Zoom in',
  zoomOutLabel = 'Zoom out',
  counter = (index, count) => `${String(index + 1)} of ${String(count)}`,
  zoomMessage,
  controller,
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
        <Sdk.DialogBackdrop
          className={styles.backdrop()}
          data-seed-scope=""
          data-color-scheme="dark"
        />
        <Sdk.DialogContent
          className={styles.popup()}
          data-seed-scope=""
          data-color-scheme="dark"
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
              onIndexChange={onIndexChange}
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
  onIndexChange: ((index: number) => void) | undefined;
  loop: boolean;
  maxZoom: number;
  texts: {
    [Key in Exclude<keyof ImageViewerTexts, 'zoomMessage'>]-?: NonNullable<ImageViewerTexts[Key]>;
  } & Pick<ImageViewerTexts, 'zoomMessage'>;
}

type Direction = 'next' | 'previous';

/* What a press may move before it counts as a drag and not a press beside the image. */
const pressSlop = 6;

/* How far a finger must travel sideways for a swipe to the next or previous image. */
const swipeDistance = 48;

/* How far an arrow key pans an image zoomed in. */
const panStep = 48;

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

/* The viewer, mounted while the dialog is open: the image on show, its zoom and the steps. */
function ImageViewerContent({
  images,
  start,
  group,
  shownRef,
  close,
  onIndexChange,
  loop,
  maxZoom,
  texts,
}: ImageViewerContentProps) {
  const count = images.length;
  const [index, setIndex] = useState(() => Math.min(Math.max(0, start), Math.max(0, count - 1)));
  const [direction, setDirection] = useState<Direction | undefined>(undefined);
  const [zoom, setZoom] = useState(1);
  const imageRef = useRef<HTMLImageElement>(null);
  const fitRef = useRef<HTMLDivElement>(null);
  const press = useRef<{ x: number; y: number; onImage: boolean } | null>(null);

  const stage = usePrimitive(imageViewerZoom, {
    maxZoom,
    zoomMessage: texts.zoomMessage,
    onZoomChange: setZoom,
  });

  const zoomed = zoom > 1.001;
  const image = images[index];
  const canGoBack = loop ? count > 1 : index > 0;
  const canGoOn = loop ? count > 1 : index < count - 1;

  const go = (to: number, towards: Direction) => {
    const next = loop ? (to + count) % count : Math.min(Math.max(0, to), count - 1);

    if (next === index) {
      return;
    }

    stage.api.reset();
    setDirection(towards);
    setIndex(next);
    onIndexChange?.(next);
  };

  const previous = () => go(index - 1, 'previous');
  const next = () => go(index + 1, 'next');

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
  }, [group, index, zoomed]);

  // The neighbours load ahead, so a step shows its image at once.
  useEffect(() => {
    for (const neighbour of [images[index - 1], images[index + 1]]) {
      if (neighbour) {
        const preload = new Image();

        if (neighbour.srcSet) {
          preload.srcset = neighbour.srcSet;
        }

        if (neighbour.sizes) {
          preload.sizes = neighbour.sizes;
        }

        preload.src = neighbour.src;
      }
    }
  }, [images, index]);

  // The keys work wherever focus is in the viewer, the dialog itself included (where it starts).
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }

    const backwards = isRTL(event.currentTarget as Element) ? 'ArrowRight' : 'ArrowLeft';
    const forwards = backwards === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';

    if (zoomed && (event.key === backwards || event.key === forwards)) {
      stage.api.viewport.panBy(event.key === 'ArrowLeft' ? panStep : -panStep, 0);
    } else if (zoomed && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
      stage.api.viewport.panBy(0, event.key === 'ArrowUp' ? panStep : -panStep);
    } else if (event.key === backwards) {
      previous();
    } else if (event.key === forwards) {
      next();
    } else if (event.key === 'Home') {
      go(0, 'previous');
    } else if (event.key === 'End') {
      go(count - 1, 'next');
    } else {
      if (maxZoom > 1) {
        stage.api.viewport.keydown(event);
      }

      return;
    }

    event.preventDefault();
  });

  useEffect(() => {
    const popup = fitRef.current?.closest<HTMLElement>('[data-slot="dialog-content"]');

    if (!popup) {
      return;
    }

    const listener = (event: KeyboardEvent) => onKeyDown(event);

    popup.addEventListener('keydown', listener);

    return () => popup.removeEventListener('keydown', listener);
  }, []);

  const stageProps: PartProps<'div'> = {
    className: styles.stage(),
    onPointerDown: (event) => {
      press.current = {
        x: event.clientX,
        y: event.clientY,
        onImage: event.target === imageRef.current,
      };
    },
    // A finger swiped sideways steps, while the image isn't zoomed in.
    onPointerUp: (event) => {
      const from = press.current;

      if (!from || zoomed || event.pointerType !== 'touch') {
        return;
      }

      const dx = event.clientX - from.x;
      const dy = event.clientY - from.y;

      if (Math.abs(dx) < swipeDistance || Math.abs(dx) < Math.abs(dy)) {
        return;
      }

      press.current = null;
      const rtl = isRTL(event.currentTarget);

      if (dx < 0 !== rtl) {
        if (canGoOn) {
          next();
        }
      } else if (canGoBack) {
        previous();
      }
    },
    // A press beside the image that didn't drag closes it, as a backdrop's does.
    onClick: (event) => {
      const from = press.current;

      press.current = null;

      if (
        from &&
        !from.onImage &&
        Math.hypot(event.clientX - from.x, event.clientY - from.y) < pressSlop
      ) {
        close(event.nativeEvent);
      }
    },
    children: (
      <ImageViewerWorld>
        <div ref={fitRef} className={styles.fit()}>
          {image && (
            <img
              key={index}
              ref={imageRef}
              src={image.src}
              {...(image.srcSet && { srcSet: image.srcSet })}
              {...(image.sizes && { sizes: image.sizes })}
              alt={image.alt}
              width={image.width}
              height={image.height}
              draggable={false}
              decoding="async"
              data-direction={direction}
              className={styles.image()}
              style={{ '--ui-image-viewer-ratio': image.width / image.height } as CSSProperties}
              onLoad={(event) =>
                event.currentTarget.style.removeProperty('--ui-image-viewer-placeholder')
              }
            />
          )}
        </div>
      </ImageViewerWorld>
    ),
  };

  const stagePart = usePart(stage, 'root', {}, stageProps, 'div');

  return (
    <>
      <Sdk.DialogTitle className="sr-only">{texts.label}</Sdk.DialogTitle>
      <div className={styles.bar()}>
        <p className={styles.counter()} aria-live="polite" aria-atomic="true">
          {count > 1 ? texts.counter(index, count) : null}
        </p>
        <div className={styles.actions()}>
          {maxZoom > 1 && (
            <>
              <IconButton
                aria-label={texts.zoomOutLabel}
                disabled={!zoomed}
                onClick={() => stage.api.zoomBy(0.5)}
              >
                <ZoomOutIcon aria-hidden />
              </IconButton>
              <IconButton
                aria-label={texts.zoomInLabel}
                disabled={zoom >= maxZoom - 0.001}
                onClick={() => stage.api.zoomBy(2)}
              >
                <ZoomInIcon aria-hidden />
              </IconButton>
            </>
          )}
          <Sdk.DialogClose render={<IconButton aria-label={texts.closeLabel} />}>
            <XIcon aria-hidden />
          </Sdk.DialogClose>
        </div>
      </div>
      {stagePart}
      {count > 1 && (
        <>
          <IconButton
            aria-label={texts.previousLabel}
            variant="solid"
            rounded="full"
            size="lg"
            disabled={!canGoBack}
            className={styles.previous()}
            onClick={previous}
          >
            <ChevronLeftIcon aria-hidden className="rtl:-scale-x-100" />
          </IconButton>
          <IconButton
            aria-label={texts.nextLabel}
            variant="solid"
            rounded="full"
            size="lg"
            disabled={!canGoOn}
            className={styles.next()}
            onClick={next}
          >
            <ChevronRightIcon aria-hidden className="rtl:-scale-x-100" />
          </IconButton>
        </>
      )}
      {image?.caption ? <div className={styles.caption()}>{image.caption}</div> : null}
    </>
  );
}

/* What the zoom moves: its transform is written straight to it as the image pans. */
function ImageViewerWorld(props: PartProps<'div'>) {
  return usePart(imageViewerZoom, 'world', {}, { ...props, className: styles.world() }, 'div');
}
