'use client';

import { ImageIcon, RotateCwIcon } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@jobber-space/components/button';
import {
  FileDropzone,
  FileDropzoneAction,
  FileDropzoneHint,
  FileDropzoneIcon,
  FileDropzoneTitle,
} from '@jobber-space/components/file-dropzone';
import {
  cropImage,
  ImageCropper,
  ImageCropperHandle,
  ImageCropperImage,
  ImageCropperRotate,
  ImageCropperSelection,
  ImageCropperViewport,
} from '@jobber-space/components/image-cropper';
import type { ImageCrop } from '@jobber-space/components/image-cropper';
import { toast } from '@jobber-space/components/toast';

const handles = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'] as const;

export default function ChosenFile() {
  const [picture, setPicture] = useState<{ file: File; url: string } | null>(null);
  const [crop, setCrop] = useState<ImageCrop | null>(null);

  // The picture shows from a blob URL of its own, let go once another one replaces it.
  const choose = (file: File | undefined) => {
    if (picture) {
      URL.revokeObjectURL(picture.url);
    }

    setPicture(file ? { file, url: URL.createObjectURL(file) } : null);
    setCrop(null);
  };

  const upload = async () => {
    if (!picture || !crop) {
      return;
    }

    // A wide banner at a fixed width, whatever the size of the photo it came from.
    const cover = await cropImage(picture.file, crop, { type: 'image/webp', width: 1200 });

    // An app uploads `cover` here; this one says what it would send.
    toast.success('Cover ready', {
      description: `${cover.name}, ${Math.round(cover.size / 1024)} KB`,
    });
  };

  if (!picture) {
    return (
      <FileDropzone accept="image/*" className="w-80" onFiles={(files) => choose(files[0])}>
        <FileDropzoneIcon>
          <ImageIcon />
        </FileDropzoneIcon>
        <FileDropzoneTitle>
          Drop a photo here or <FileDropzoneAction>choose</FileDropzoneAction>
        </FileDropzoneTitle>
        <FileDropzoneHint>The cover of your course page</FileDropzoneHint>
      </FileDropzone>
    );
  }

  return (
    <div className="flex w-80 flex-col gap-3">
      <ImageCropper
        aria-label="Cover"
        src={picture.url}
        mode="box"
        aspectRatio={3}
        onCropChange={setCrop}
      >
        <ImageCropperViewport>
          <ImageCropperImage />
          <ImageCropperSelection />
          {handles.map((position) => (
            <ImageCropperHandle key={position} position={position} />
          ))}
        </ImageCropperViewport>
        <div className="flex gap-2">
          <ImageCropperRotate render={<Button variant="outline" tone="neutral" size="sm" />}>
            <RotateCwIcon aria-hidden />
            Rotate
          </ImageCropperRotate>
          <Button variant="ghost" tone="neutral" size="sm" onClick={() => choose(undefined)}>
            Another photo
          </Button>
        </div>
      </ImageCropper>
      <Button onClick={upload} className="self-start">
        Use as cover
      </Button>
    </div>
  );
}
