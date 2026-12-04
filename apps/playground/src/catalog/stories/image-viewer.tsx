import Image from 'next/image';

import { ImageViewer, ImageViewerTrigger } from '@jobber-space/components/image-viewer';

import { boolean, options } from '../controls';
import { photos } from '../demos/photos';
import { defineStory } from '../story';

const controls = {
  images: options(['gallery', 'single']),
  loop: boolean(false),
  zoom: boolean(true),
  captions: boolean(true),
};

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
