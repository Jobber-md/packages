'use client';

import * as Sdk from '@ui-sdk/react/image-cropper';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';

import { imageCropperStyles } from './image-cropper.styles.js';

const styles = imageCropperStyles();

export { cropImage } from '@ui-sdk/react/image';
export type { CropImageOptions } from '@ui-sdk/react/image';

export {
  createImageCropperController,
  ImageCropperFlip,
  ImageCropperRotate,
} from '@ui-sdk/react/image-cropper';
export type {
  ImageCrop,
  ImageCropperController,
  ImageCropperCropChangeDetails,
  ImageCropperCropCommitDetails,
  ImageCropperHandlePosition,
  ImageCropperMode,
  ImageCropperShape,
} from '@ui-sdk/react/image-cropper';

export type ImageCropperProps = Loose<ComponentProps<typeof Sdk.ImageCropper>>;

/**
 * Holds the crop and the picture's `src`: a group, named by its `aria-label`.
 *
 * On ui-sdk's ImageCropper: the part of a picture to keep, before it is saved. The crop is
 * a box in the picture's own pixels, with its quarter turn and flips (`ImageCrop`), and
 * `cropImage` draws it into a new file. `mode="box"` moves and resizes a selection over the
 * whole picture (its handles); `mode="frame"` keeps the selection still and pans and zooms
 * the picture under it (an avatar). Arrows move the crop (Shift: ten times), + and − zoom,
 * R turns the picture. Its parts' `data-slot` are `image-cropper`, `image-cropper-viewport`,
 * `image-cropper-selection`…
 *
 * ```tsx
 * <ImageCropper aria-label="Photo" src={url} mode="frame" aspectRatio={1} shape="circle"
 *   maxZoom={3} onCropChange={setCrop}>
 *   <ImageCropperViewport className="aspect-square w-64">
 *     <ImageCropperImage onError={…} />
 *     <ImageCropperSelection>
 *       <ImageCropperGrid />
 *     </ImageCropperSelection>
 *   </ImageCropperViewport>
 *   <ImageCropperZoom />
 * </ImageCropper>
 * ```
 *
 * A box's handles go beside the selection in the viewport, not inside it: the selection is a
 * slider, whose children are hidden from assistive technology.
 *
 * ```tsx
 * <ImageCropperSelection />
 * <ImageCropperHandle position="nw" />
 * <ImageCropperHandle position="se" />
 *
 * const file = await cropImage(url, crop, { name: 'avatar.jpg', type: 'image/jpeg', width: 512 });
 * ```
 *
 * ImageCropperRotate turns the picture a quarter clockwise, ImageCropperFlip mirrors it (left
 * to right, or top to bottom with `direction="vertical"`); their content and name are the
 * caller's.
 *
 * The selection, the handles and the zoom are named in English ("Crop", "Top edge", "Zoom")
 * unless given an `aria-label`. ui-sdk also says two things in English that a prop can't
 * change in 0.1.0-beta.20 (vercel-labs/ui#686): the `aria-roledescription` ("crop area",
 * "resize handle") and the selection's `aria-valuetext` ("300 by 300 pixels, at 50, 0").
 */
export function ImageCropper({ className, ...props }: ImageCropperProps) {
  return <Sdk.ImageCropper {...defined(props)} className={mergeClass(styles.root(), className)} />;
}

type SdkViewportProps = ComponentProps<typeof Sdk.ImageCropperViewport>;

/** Where the picture shows: a box fits it whole; a frame takes the size it is given. */
export function ImageCropperViewport({ className, ...props }: Loose<SdkViewportProps>) {
  return (
    <Sdk.ImageCropperViewport
      {...defined(props)}
      className={mergeClass(styles.viewport(), className)}
    />
  );
}

type SdkImageProps = ComponentProps<typeof Sdk.ImageCropperImage>;

/**
 * The picture, turned and flipped. No text of its own by default (`alt=""`): the cropper is
 * named, and the selection says the crop. `onLoad` and `onError` are the image's own.
 */
export function ImageCropperImage({ className, alt, ...props }: Loose<SdkImageProps>) {
  return (
    <Sdk.ImageCropperImage
      {...defined(props)}
      alt={alt ?? ''}
      className={mergeClass(styles.image(), className)}
    />
  );
}

type SdkSelectionProps = ComponentProps<typeof Sdk.ImageCropperSelection>;

/** The crop over the picture: a slider the pointer drags and the arrows move. */
export function ImageCropperSelection({
  className,
  'aria-label': label = 'Crop',
  ...props
}: Loose<SdkSelectionProps>) {
  return (
    <Sdk.ImageCropperSelection
      {...defined(props)}
      aria-label={label}
      className={mergeClass(styles.selection(), className)}
    />
  );
}

type SdkGridProps = ComponentProps<typeof Sdk.ImageCropperGrid>;

/** Lines across the selection in thirds, shown while a pointer drags. */
export function ImageCropperGrid({ className, ...props }: Loose<SdkGridProps>) {
  return (
    <Sdk.ImageCropperGrid {...defined(props)} className={mergeClass(styles.grid(), className)} />
  );
}

type SdkHandleProps = ComponentProps<typeof Sdk.ImageCropperHandle>;

export type ImageCropperHandleProps = Loose<Omit<SdkHandleProps, 'position'>> & {
  position: Sdk.ImageCropperHandlePosition;
};

/** A handle's name by where it sits, unless `aria-label` gives another. */
const HANDLE_NAMES: Record<Sdk.ImageCropperHandlePosition, string> = {
  n: 'Top edge',
  e: 'Right edge',
  s: 'Bottom edge',
  w: 'Left edge',
  ne: 'Top right corner',
  nw: 'Top left corner',
  se: 'Bottom right corner',
  sw: 'Bottom left corner',
};

/**
 * Resizes a box's selection from its edge or corner; hidden in a frame. Beside the
 * selection in the viewport, which ui-sdk places it in. Named by where it sits ("Top edge").
 */
export function ImageCropperHandle({
  className,
  'aria-label': label,
  ...props
}: ImageCropperHandleProps) {
  return (
    <Sdk.ImageCropperHandle
      {...defined(props)}
      aria-label={label ?? HANDLE_NAMES[props.position]}
      className={mergeClass(styles.handle(), className)}
    />
  );
}

type SdkZoomProps = ComponentProps<typeof Sdk.ImageCropperZoom>;

/** A range input for the zoom, from 1 to the cropper's `maxZoom`. */
export function ImageCropperZoom({
  className,
  'aria-label': label = 'Zoom',
  ...props
}: Loose<SdkZoomProps>) {
  return (
    <Sdk.ImageCropperZoom
      {...defined(props)}
      aria-label={label}
      className={mergeClass(styles.zoom(), className)}
    />
  );
}
