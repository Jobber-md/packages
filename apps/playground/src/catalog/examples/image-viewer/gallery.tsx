'use client';

import { ImageViewer, ImageViewerTrigger } from '@jobber-space/components/image-viewer';
import type { ImageViewerImage } from '@jobber-space/components/image-viewer';

/*
 * Invented pictures drawn as SVG, so the example downloads nothing: an app's are the URLs of
 * its photos, with a smaller thumbnail of each for the grid.
 */
function scene(width: number, height: number, sky: string, ground: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="${sky}"/><circle cx="${width * 0.7}" cy="${height * 0.3}" r="${Math.min(width, height) * 0.09}" fill="#fff8e1"/><path d="M0 ${height * 0.65} Q ${width * 0.3} ${height * 0.45} ${width} ${height * 0.6} V ${height} H 0 Z" fill="${ground}"/></svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const photos: ImageViewerImage[] = [
  {
    src: scene(1600, 1000, '#f4a261', '#6d4c41'),
    alt: 'Hills at sunrise under an orange sky',
    width: 1600,
    height: 1000,
    caption: 'Sunrise over the hills',
  },
  {
    src: scene(1000, 1400, '#1d2a4d', '#0d1321'),
    alt: 'A full moon over dark hills at night',
    width: 1000,
    height: 1400,
    caption: 'The moon at midnight',
  },
  {
    src: scene(1200, 1200, '#8ecae6', '#52b788'),
    alt: 'Green hills under a clear blue sky at noon',
    width: 1200,
    height: 1200,
    caption: 'Noon in the valley',
  },
  {
    src: scene(1800, 900, '#b5838d', '#4a3f6b'),
    alt: 'A low sun over purple hills at dusk',
    width: 1800,
    height: 900,
    caption: 'Dusk, the last light',
  },
];

export default function Gallery() {
  return (
    <ImageViewer images={photos}>
      <div className="grid w-full max-w-md grid-cols-4 gap-2">
        {photos.map((photo, index) => (
          <ImageViewerTrigger key={photo.alt} index={index} className="aspect-square">
            {/* A plain image: next/image, where the app has it, makes the thumbnail smaller. */}
            {/* oxlint-disable-next-line next/no-img-element */}
            <img src={photo.src} alt={photo.alt} />
          </ImageViewerTrigger>
        ))}
      </div>
    </ImageViewer>
  );
}
