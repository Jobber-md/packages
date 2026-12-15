'use client';

import {
  Carousel,
  CarouselContent,
  CarouselIndicators,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
} from '@jobber-space/components/carousel';

/* Invented scenes drawn as SVG, a sky, hills and a sun; an app gives its photos' addresses. */
function scene(sky: string, hills: string, sun: string) {
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="${sky}"/><circle cx="540" cy="200" r="60" fill="${sun}"/><path d="M0 380 Q200 300 400 380 T800 360 V600 H0 Z" fill="${hills}"/></svg>`,
  )}`;
}

const photos = [
  { src: scene('#fde2c4', '#5b3a62', '#fff4d6'), alt: 'Hills at sunrise under an orange sky' },
  { src: scene('#3c5a8a', '#0a1426', '#f1f3f8'), alt: 'A full moon over dark hills at night' },
  { src: scene('#e0f4ff', '#2f7d6d', '#ffe066'), alt: 'Green hills under a clear blue sky' },
  { src: scene('#f0a6ca', '#2b1b3d', '#ffd1a1'), alt: 'A low sun over purple hills at dusk' },
];

export default function Photos() {
  return (
    // Over a picture the controls go on top of it, and the last photo leads back to the first.
    <Carousel aria-label="Photos of the venue" controls="overlay" loop className="w-full max-w-xl">
      <CarouselViewport>
        <CarouselContent>
          {photos.map((photo) => (
            <CarouselItem key={photo.alt}>
              {/* A plain image here; an app on Next gives its `next/image` in its place. */}
              {/* oxlint-disable-next-line next/no-img-element */}
              <img
                src={photo.src}
                alt={photo.alt}
                width={800}
                height={600}
                className="aspect-[4/3] w-full rounded-md object-cover"
              />
            </CarouselItem>
          ))}
        </CarouselContent>
      </CarouselViewport>
      <CarouselPrevious />
      <CarouselNext />
      <CarouselIndicators count={photos.length} label={(page) => `Photo ${page}`} />
    </Carousel>
  );
}
