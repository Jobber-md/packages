'use client';

import { DownloadIcon } from 'lucide-react';

import { Button } from '@jobber-space/components/button';
import { ImageViewer, ImageViewerTrigger } from '@jobber-space/components/image-viewer';
import type { ImageViewerImage } from '@jobber-space/components/image-viewer';

// An invented screenshot drawn as SVG, so the example downloads nothing.
const screenshot = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800"><rect width="100%" height="100%" fill="#eef1f5"/><rect x="40" y="40" width="1200" height="64" rx="12" fill="#ffffff"/><rect x="40" y="136" width="380" height="624" rx="12" fill="#ffffff"/><rect x="452" y="136" width="788" height="300" rx="12" fill="#dbe4f0"/><rect x="452" y="468" width="788" height="292" rx="12" fill="#ffffff"/></svg>',
)}`;

// A person's upload: its size isn't known, so the viewer finds its proportions itself.
const images: ImageViewerImage[] = [
  { src: screenshot, alt: 'The order page, with the refund button greyed out' },
];

// The bar's own button for the image on show: a link that saves it, named as the button is.
function downloadAction(index: number) {
  return (
    <Button
      variant="ghost"
      tone="neutral"
      aria-label="Download"
      render={<a href={images[index]?.src} download="screenshot.svg" aria-label="Download" />}
    >
      <DownloadIcon aria-hidden />
    </Button>
  );
}

export default function Attachment() {
  return (
    <div className="flex max-w-sm flex-col gap-2">
      <p className="text-md text-neutral">
        The refund button stays grey after I pick the order. Screenshot attached.
      </p>
      <ImageViewer images={images} colorScheme="light" actions={downloadAction}>
        <ImageViewerTrigger index={0} className="h-24 w-40 rounded-md">
          {/* A plain image: the thumbnail is already small, and next/image is a Next.js app's choice. */}
          {/* oxlint-disable-next-line next/no-img-element */}
          <img src={screenshot} alt="The order page, with the refund button greyed out" />
        </ImageViewerTrigger>
      </ImageViewer>
    </div>
  );
}
