import Image from 'next/image';

import { ImageViewer, ImageViewerTrigger } from '@jobber-space/components/image-viewer';
import type { ImageViewerImage } from '@jobber-space/components/image-viewer';

import { boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  images: options(['gallery', 'single']),
  loop: boolean(false),
  zoom: boolean(true),
  captions: boolean(true),
};

/*
 * Invented scenes drawn as SVG in data URLs, there on the server as in the browser and with
 * nothing to download: a sky, hills or a sea, a sun or a moon, in three proportions, so the
 * flight from a square thumbnail crops each one differently.
 */
function scene(width: number, height: number, sky: [string, string], ground: string, sun: string) {
  const horizon = height * 0.62;

  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="s" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${sky[0]}"/>
      <stop offset="1" stop-color="${sky[1]}"/>
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#s)"/>
  <circle cx="${width * 0.68}" cy="${horizon * 0.55}" r="${Math.min(width, height) * 0.09}" fill="${sun}"/>
  <path d="M0 ${horizon} Q ${width * 0.25} ${horizon - height * 0.14} ${width * 0.5} ${horizon} T ${width} ${horizon - height * 0.05} V ${height} H 0 Z" fill="${ground}" opacity="0.75"/>
  <path d="M0 ${horizon + height * 0.08} Q ${width * 0.4} ${horizon - height * 0.04} ${width} ${horizon + height * 0.1} V ${height} H 0 Z" fill="${ground}"/>
</svg>`,
  )}`;
}

const photos: ImageViewerImage[] = [
  {
    src: scene(1600, 1000, ['#f8b26a', '#fde2c4'], '#5b3a62', '#fff4d6'),
    alt: 'Hills at sunrise under an orange sky',
    width: 1600,
    height: 1000,
    caption: 'Sunrise over the hills',
  },
  {
    src: scene(1000, 1400, ['#0b1d3a', '#3c5a8a'], '#0a1426', '#f1f3f8'),
    alt: 'A full moon over dark hills at night',
    width: 1000,
    height: 1400,
    caption: 'The moon at midnight',
  },
  {
    src: scene(1200, 1200, ['#8fd3f4', '#e0f4ff'], '#2f7d6d', '#ffe066'),
    alt: 'Green hills under a clear blue sky at noon',
    width: 1200,
    height: 1200,
    caption: 'Noon in the valley',
  },
  {
    src: scene(1800, 900, ['#5f2c82', '#f0a6ca'], '#2b1b3d', '#ffd1a1'),
    alt: 'A low sun over purple hills at dusk',
    width: 1800,
    height: 900,
    caption: 'Dusk, the last light',
  },
  {
    src: scene(1400, 1000, ['#cfd9df', '#e2ebf0'], '#7a8a99', '#ffffff'),
    alt: 'Grey hills under a pale, misty sky',
    width: 1400,
    height: 1000,
    caption: 'Morning mist',
  },
];

export const imageViewerStory = defineStory({
  slug: 'image-viewer',
  name: 'ImageViewer',
  category: 'overlays',
  about: 'Images that open over the whole screen from their thumbnails, step through and zoom in',
  module: '@jobber-space/components/image-viewer',
  imports: 'ImageViewer, ImageViewerTrigger, type ImageViewerImage',
  controls,
  render: ({ images, loop, zoom, captions }) => {
    const shown = (images === 'single' ? photos.slice(0, 1) : photos).map((photo) =>
      captions ? photo : { ...photo, caption: undefined },
    );

    return (
      <ImageViewer images={shown} loop={loop} maxZoom={zoom ? 4 : 1}>
        <div className="grid w-full max-w-xl grid-cols-3 gap-2 sm:grid-cols-5">
          {shown.map((photo, index) => (
            <ImageViewerTrigger key={photo.alt} index={index} className="aspect-square">
              {/* A data URL, which next/image passes through as it is. */}
              <Image
                src={photo.src}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                unoptimized
              />
            </ImageViewerTrigger>
          ))}
        </div>
      </ImageViewer>
    );
  },
  code: (values) =>
    `const photos: ImageViewerImage[] = [\n  { src: '/photos/sunrise.jpg', alt: 'Hills at sunrise under an orange sky', width: 1600, height: 1000${values.captions ? ", caption: 'Sunrise over the hills'" : ''} },\n  …\n];\n\n<ImageViewer images={photos}${values.loop ? ' loop' : ''}${values.zoom ? '' : ' maxZoom={1}'}>\n  {photos.map((photo, index) => (\n    <ImageViewerTrigger key={photo.src} index={index} className="aspect-square">\n      <Image src={photo.thumbnail} alt={photo.alt} width={photo.width} height={photo.height} sizes="10rem" />\n    </ImageViewerTrigger>\n  ))}\n</ImageViewer>`,
});
