import { DownloadIcon } from 'lucide-react';
import Image from 'next/image';

import { Button } from '@jobber-space/components/button';
import { ImageViewer, ImageViewerTrigger } from '@jobber-space/components/image-viewer';

import { boolean, options } from '../controls';
import { photos } from '../demos/photos';
import { defineStory } from '../story';

const controls = {
  images: options(['gallery', 'single']),
  loop: boolean(false),
  zoom: boolean(true),
  captions: boolean(true),
  sizes: boolean(true),
  download: boolean(),
  colorScheme: options(['dark', 'light']),
};

export const imageViewerStory = defineStory({
  slug: 'image-viewer',
  name: 'ImageViewer',
  category: 'overlays',
  about: 'Images that open over the whole screen from their thumbnails, step through and zoom in',
  module: '@jobber-space/components/image-viewer',
  imports: 'ImageViewer, ImageViewerTrigger, type ImageViewerImage',
  controls,
  render: ({ images, loop, zoom, captions, sizes, download, colorScheme }) => {
    const sources = images === 'single' ? photos.slice(0, 1) : photos;
    // Without their sizes, as a person's uploads come: the viewer finds the proportions.
    const shown = sources.map((photo) => ({
      ...photo,
      ...(captions ? {} : { caption: undefined }),
      ...(sizes ? {} : { width: undefined, height: undefined }),
    }));

    return (
      <ImageViewer
        images={shown}
        loop={loop}
        maxZoom={zoom ? 4 : 1}
        colorScheme={colorScheme}
        // A button of the app's own, for the image on show: here, saving it.
        {...(download && {
          actions: (index: number) => (
            <Button
              variant="ghost"
              tone="neutral"
              aria-label="Download"
              // A function, so the link visibly gets the button's name (and the linter sees it).
              render={({ children, ...props }) => (
                <a {...props} href={shown[index]?.src} download={`photo-${String(index + 1)}`}>
                  {children}
                </a>
              )}
            >
              <DownloadIcon aria-hidden />
            </Button>
          ),
        })}
      >
        <div className="grid w-full max-w-xl grid-cols-3 gap-2 sm:grid-cols-5">
          {sources.map((photo, index) => (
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
    `const photos: ImageViewerImage[] = [\n  { src: '/photos/sunrise.jpg', alt: 'Hills at sunrise under an orange sky', width: 1600, height: 1000${values.captions ? ", caption: 'Sunrise over the hills'" : ''} },\n  …\n];\n\n<ImageViewer images={photos}${values.loop ? ' loop' : ''}${values.zoom ? '' : ' maxZoom={1}'}${values.colorScheme === 'light' ? ' colorScheme="light"' : ''}${values.download ? '\n  actions={(index) => (\n    <Button variant="ghost" tone="neutral" aria-label="Download" render={<a href={photos[index].src} download />}>\n      <DownloadIcon aria-hidden />\n    </Button>\n  )}\n' : ''}>\n  {photos.map((photo, index) => (\n    <ImageViewerTrigger key={photo.src} index={index} className="aspect-square">\n      <Image src={photo.thumbnail} alt={photo.alt} width={photo.width} height={photo.height} sizes="10rem" />\n    </ImageViewerTrigger>\n  ))}\n</ImageViewer>`,
});
