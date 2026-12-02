'use client';

import { FlipHorizontal2Icon, RotateCwIcon, ZoomInIcon, ZoomOutIcon } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@jobber-space/components/button';
import {
  ImageCropper,
  ImageCropperFlip,
  ImageCropperGrid,
  ImageCropperHandle,
  ImageCropperImage,
  ImageCropperRotate,
  ImageCropperSelection,
  ImageCropperViewport,
  ImageCropperZoom,
} from '@jobber-space/components/image-cropper';
import type { ImageCrop } from '@jobber-space/components/image-cropper';
import { cn } from '@jobber-space/components/utils';

/*
 * A 1600 × 1000 picture with a grid, a circle and corner marks, so a crop's edges are easy
 * to see: an SVG in a data URL, there on the server as in the browser.
 */
const sample = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#3b5bdb"/>
      <stop offset="0.5" stop-color="#12b886"/>
      <stop offset="1" stop-color="#f59f00"/>
    </linearGradient>
    <pattern id="p" width="100" height="100" patternUnits="userSpaceOnUse">
      <path d="M100 0H0V100" fill="none" stroke="rgb(255 255 255 / 0.35)" stroke-width="2"/>
    </pattern>
  </defs>
  <rect width="1600" height="1000" fill="url(#g)"/>
  <rect width="1600" height="1000" fill="url(#p)"/>
  <circle cx="800" cy="500" r="220" fill="#fff"/>
  <text x="800" y="510" fill="#1d2333" font-family="sans-serif" font-size="160" font-weight="bold" text-anchor="middle" dominant-baseline="middle">V</text>
  <circle cx="60" cy="60" r="40" fill="#e03131"/>
  <circle cx="1540" cy="60" r="40" fill="#e03131"/>
  <circle cx="60" cy="940" r="40" fill="#e03131"/>
  <circle cx="1540" cy="940" r="40" fill="#e03131"/>
</svg>`,
)}`;

const handles = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'] as const;

/**
 * The cropper on the sample, its crop in the picture's pixels under it: a frame pans and
 * zooms the picture under a still selection (an avatar), a box resizes the selection by its
 * handles (a logo).
 */
export function ImageCropperDemo({
  mode,
  shape,
  zoom,
  actions,
}: {
  mode: 'frame' | 'box';
  shape: 'circle' | 'rectangle';
  zoom: boolean;
  actions: boolean;
}) {
  const [crop, setCrop] = useState<ImageCrop | null>(null);

  return (
    <div className="flex w-80 flex-col gap-3">
      <ImageCropper
        // A new mode or shape starts from a fresh crop.
        key={`${mode}-${shape}`}
        aria-label="Photo: drag or use the arrow keys, + and − zoom, R turns"
        src={sample}
        mode={mode}
        shape={shape}
        aspectRatio={mode === 'frame' || shape === 'circle' ? 1 : undefined}
        maxZoom={3}
        onCropChange={setCrop}
      >
        <ImageCropperViewport className={cn(mode === 'frame' && 'aspect-square w-64')}>
          <ImageCropperImage />
          <ImageCropperSelection>
            <ImageCropperGrid />
          </ImageCropperSelection>
          {mode === 'box' &&
            handles.map((position) => <ImageCropperHandle key={position} position={position} />)}
        </ImageCropperViewport>
        {zoom && (
          <div className="flex w-full max-w-64 items-center gap-2 text-neutral-muted">
            <ZoomOutIcon aria-hidden className="size-icon-md shrink-0" />
            <ImageCropperZoom />
            <ZoomInIcon aria-hidden className="size-icon-md shrink-0" />
          </div>
        )}
        {actions && (
          <div className="flex gap-2">
            <ImageCropperRotate render={<Button variant="outline" tone="neutral" size="sm" />}>
              <RotateCwIcon aria-hidden />
              Rotate
            </ImageCropperRotate>
            <ImageCropperFlip render={<Button variant="outline" tone="neutral" size="sm" />}>
              <FlipHorizontal2Icon aria-hidden />
              Flip
            </ImageCropperFlip>
          </div>
        )}
      </ImageCropper>
      <code className="text-center text-xs text-neutral-muted tabular-nums">
        {crop
          ? `x ${crop.x} · y ${crop.y} · ${crop.width} × ${crop.height} · ${crop.rotation ?? 0}°${crop.flipX ? ' · flipped' : ''}`
          : 'Loading…'}
      </code>
    </div>
  );
}
