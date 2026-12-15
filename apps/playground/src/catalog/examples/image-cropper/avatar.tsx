'use client';

import { useState } from 'react';

import { Avatar, AvatarFallback, AvatarImage } from '@jobber-space/components/avatar';
import { Button } from '@jobber-space/components/button';
import {
  cropImage,
  ImageCropper,
  ImageCropperGrid,
  ImageCropperImage,
  ImageCropperSelection,
  ImageCropperViewport,
  ImageCropperZoom,
} from '@jobber-space/components/image-cropper';
import type { ImageCrop } from '@jobber-space/components/image-cropper';

/* An invented portrait, drawn as an SVG so the example needs no file. */
const photo = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <rect width="1200" height="800" fill="#d0ebff"/>
  <rect y="560" width="1200" height="240" fill="#a5d8ff"/>
  <circle cx="640" cy="330" r="130" fill="#f4c7a1"/>
  <path d="M500 300a140 150 0 0 1 280 0c0-40-60-120-140-120s-140 80-140 120z" fill="#5c3d2e"/>
  <path d="M420 800c0-170 100-280 220-280s220 110 220 280z" fill="#1c7ed6"/>
</svg>`,
)}`;

export default function ProfilePhoto() {
  const [crop, setCrop] = useState<ImageCrop | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  // The picture is cut in the browser: the server gets a small square file, not the photo.
  const save = async () => {
    if (!crop) {
      return;
    }

    const file = await cropImage(photo, crop, { type: 'image/png', width: 256, shape: 'circle' });

    setSaved(URL.createObjectURL(file));
  };

  return (
    <div className="flex flex-col items-start gap-3">
      <ImageCropper
        aria-label="Profile photo"
        src={photo}
        mode="frame"
        shape="circle"
        aspectRatio={1}
        maxZoom={3}
        onCropChange={setCrop}
      >
        <ImageCropperViewport className="aspect-square w-64">
          <ImageCropperImage />
          <ImageCropperSelection>
            <ImageCropperGrid />
          </ImageCropperSelection>
        </ImageCropperViewport>
        <ImageCropperZoom className="w-64" />
      </ImageCropper>
      <div className="flex items-center gap-3">
        <Button onClick={save}>Save photo</Button>
        <Avatar size="lg">
          {saved && <AvatarImage src={saved} alt="" />}
          <AvatarFallback>AR</AvatarFallback>
        </Avatar>
      </div>
    </div>
  );
}
