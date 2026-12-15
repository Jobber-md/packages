'use client';

import { mergeProps } from '@ui-sdk/react/primitive';
import { useState } from 'react';
import type { ComponentProps, SyntheticEvent } from 'react';

export type AvatarLoadingStatus = 'loading' | 'loaded' | 'error';

export type AvatarImageProps = Omit<ComponentProps<'img'>, 'alt'> & {
  /**
   * The person's name, or `""` where a name beside the avatar already says who it is (a row, a
   * header): a screen reader then hears that name once.
   */
  alt: string;
};

/** What the image's own `load` or `error` said, for the source it said it of. */
type Loaded = { src: string | undefined; status: AvatarLoadingStatus };

/**
 * The photo: a real `img` in the server's markup, so the browser fetches it before the page is
 * interactive, lying over the fallback (avatar.css). Once interactive it carries
 * `data-loading-status`: `loading` keeps it out of sight until it loads, `loaded` fades it in
 * and hides the fallback from screen readers, `error` hides it and leaves the fallback. What the
 * browser did before then (a cached image, a failed one) reads off the element.
 */
export function AvatarImage({ src, alt, onLoad, onError, ...props }: AvatarImageProps) {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState<Loaded>();
  let status: AvatarLoadingStatus | undefined;

  if (!src) {
    status = 'error';
  } else if (loaded?.src === src) {
    ({ status } = loaded);
  } else if (image) {
    status = 'loading';

    if (image.complete) {
      status = image.naturalWidth > 0 ? 'loaded' : 'error';
    }
  }

  // One merged ref for the same pair, so React doesn't detach and attach it on each render.
  const merged = mergeProps(
    {
      'data-slot': 'avatar-image',
      'data-loading-status': status,
      hidden: status === 'error' || undefined,
      src,
      alt,
      onLoad: (event: SyntheticEvent<HTMLImageElement>) => {
        setLoaded({ src, status: 'loaded' });
        onLoad?.(event);
      },
      onError: (event: SyntheticEvent<HTMLImageElement>) => {
        setLoaded({ src, status: 'error' });
        onError?.(event);
      },
      ...props,
    },
    { ref: setImage },
  );

  return <img alt={alt} {...merged} />;
}
