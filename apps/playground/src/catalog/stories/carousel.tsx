import Image from 'next/image';

import {
  Carousel,
  CarouselContent,
  CarouselIndicators,
  CarouselItem,
  CarouselNext,
  CarouselPlayToggle,
  CarouselPrevious,
  CarouselViewport,
} from '@jobber-space/components/carousel';
import { ImageViewer, ImageViewerTrigger } from '@jobber-space/components/image-viewer';
import { themeVariants } from '@jobber-space/components/variants';

import { cn } from '#/lib/cn';

import { boolean, given, look, options } from '../controls';
import { photos } from '../demos/photos';
import { defineStory } from '../story';

const controls = {
  layout: look(themeVariants.carousel.layout),
  variant: look(themeVariants.carousel.variant),
  orientation: options(['horizontal', 'vertical']),
  perView: options(['1', '2', '3']),
  loop: boolean(false),
  autoplay: boolean(false),
  viewer: boolean(false),
};

/* Slides in view, as the class an app would write on the root (whole, for Tailwind to find). */
const perViewClass = {
  '1': '[--carousel-per-view:1]',
  '2': '[--carousel-per-view:2]',
  '3': '[--carousel-per-view:3]',
} as const;

export const carouselStory = defineStory({
  slug: 'carousel',
  name: 'Carousel',
  category: 'layout',
  about:
    'Slides a view at a time that swipe, drag and snap, with arrows, dots, a loop and rotation',
  module: '@jobber-space/components/carousel',
  imports:
    'Carousel, CarouselContent, CarouselIndicators, CarouselItem, CarouselNext, CarouselPlayToggle, CarouselPrevious, CarouselViewport',
  controls,
  render: ({ layout, variant, orientation, perView, loop, autoplay, viewer }) => {
    const vertical = orientation === 'vertical';

    const carousel = (
      <Carousel
        aria-label="Landscapes"
        layout={given(layout)}
        variant={given(variant)}
        orientation={orientation}
        loop={loop}
        defaultPlaying={autoplay}
        className={cn('w-full max-w-xl', perViewClass[perView])}
      >
        <CarouselViewport className={vertical ? 'h-80' : undefined}>
          <CarouselContent className={vertical ? 'h-full' : undefined}>
            {photos.map((photo, index) => (
              <CarouselItem key={photo.alt}>
                {viewer ? (
                  <ImageViewerTrigger
                    index={index}
                    className={vertical ? 'size-full' : 'aspect-[4/3] w-full'}
                  >
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      width={photo.width}
                      height={photo.height}
                    />
                  </ImageViewerTrigger>
                ) : (
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    width={photo.width}
                    height={photo.height}
                    className={cn(
                      'w-full rounded-md object-cover',
                      vertical ? 'h-full' : 'aspect-[4/3]',
                    )}
                  />
                )}
              </CarouselItem>
            ))}
          </CarouselContent>
        </CarouselViewport>
        <CarouselPrevious />
        <CarouselNext />
        {autoplay && <CarouselPlayToggle />}
        <CarouselIndicators count={photos.length} />
      </Carousel>
    );

    return viewer ? <ImageViewer images={photos}>{carousel}</ImageViewer> : carousel;
  },
  code: (values) => {
    const props = [
      'aria-label="Landscapes"',
      values.layout === 'overlay' ? 'layout="overlay"' : '',
      values.variant === 'scale' ? 'variant="scale"' : '',
      values.orientation === 'vertical' ? 'orientation="vertical"' : '',
      values.loop ? 'loop' : '',
      values.autoplay ? 'defaultPlaying' : '',
      values.perView === '1' ? '' : `className="[--carousel-per-view:${values.perView}]"`,
    ]
      .filter(Boolean)
      .join(' ');
    const slide = values.viewer
      ? `<ImageViewerTrigger index={index} className="aspect-[4/3] w-full">\n            <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} />\n          </ImageViewerTrigger>`
      : `<Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} className="aspect-[4/3] w-full rounded-md object-cover" />`;
    const carousel = `<Carousel ${props}>\n  <CarouselViewport${values.orientation === 'vertical' ? ' className="h-80"' : ''}>\n    <CarouselContent>\n      {photos.map((photo${values.viewer ? ', index' : ''}) => (\n        <CarouselItem key={photo.src}>\n          ${slide}\n        </CarouselItem>\n      ))}\n    </CarouselContent>\n  </CarouselViewport>\n  <CarouselPrevious />\n  <CarouselNext />${values.autoplay ? '\n  <CarouselPlayToggle />' : ''}\n  <CarouselIndicators count={photos.length} />\n</Carousel>`;

    return values.viewer
      ? `<ImageViewer images={photos}>\n${carousel.replace(/^/gm, '  ')}\n</ImageViewer>`
      : carousel;
  },
});
