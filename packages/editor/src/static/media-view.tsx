import type { Node } from '@tiptap/pm/model';
import { ImageOffIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import {
  ImageSize,
  isVideoLink,
  MediaNode,
  VideoProvider,
  videoEmbedSrc,
} from '../document/index.js';
import { media as mediaSchema } from '../schema/index.js';
import { defineViewFeature } from './view-feature.js';
import type { NodeViewProps, ViewFeature } from './view-feature.js';

/** What the reader takes for images and video. */
export interface MediaViewProps {
  /** Links to the text's uploaded files, by file id. */
  media?: Record<string, string>;
  /** In place of an image or video without a link in `media`. */
  unavailableText?: ReactNode;
}

/**
 * Images, videos and YouTube or Vimeo embeds: an uploaded file from `media` (file id → a link
 * the app got for it), one without a link shows as unavailable; YouTube and Vimeo in their
 * privacy-friendly players.
 */
export function media(): ViewFeature<'media', MediaViewProps> {
  return defineViewFeature(mediaSchema(), {
    props: ['media', 'unavailableText'],
    nodes: ({
      media: links = {},
      unavailableText = 'This image or video is unavailable.',
    }: MediaViewProps) => {
      const Figure = ({ node }: NodeViewProps) => mediaFigure(node, links, unavailableText);

      return {
        [MediaNode.Image]: Figure,
        [MediaNode.Video]: Figure,
        [MediaNode.Embed]: Figure,
      };
    },
  });
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function mediaFigure(
  node: Node,
  links: Record<string, string>,
  unavailableText: ReactNode,
): ReactNode {
  const attrs = node.attrs;
  const name = node.type.name;
  const caption = text(attrs['caption']);
  const fileId = text(attrs['fileId']);
  const url = fileId ? links[fileId] : undefined;
  let body: ReactNode = null;

  if (name === MediaNode.Embed) {
    const link = { provider: attrs['provider'], videoId: attrs['videoId'] };

    body = isVideoLink(link) ? (
      // The provider's own player: a sandbox would break it (it needs scripts and its origin).
      // oxlint-disable-next-line react/iframe-missing-sandbox
      <iframe
        src={videoEmbedSrc(link)}
        title={caption || (link.provider === VideoProvider.YouTube ? 'YouTube' : 'Vimeo')}
        loading="lazy"
        allow="fullscreen; picture-in-picture; encrypted-media"
        referrerPolicy="strict-origin-when-cross-origin"
      />
    ) : null;
  } else if (url && name === MediaNode.Image) {
    // A link the app got for the file, often signed and short-lived: not for an image optimiser.
    body = <img src={url} alt={text(attrs['alt'])} loading="lazy" />;
  } else if (url) {
    // Uploaded videos come without subtitle files yet.
    // oxlint-disable-next-line jsx-a11y/media-has-caption
    body = <video src={url} controls preload="metadata" controlsList="nodownload" />;
  }

  const size = Object.values(ImageSize).find((value) => value === attrs['size']);

  return (
    <figure data-size={name === MediaNode.Image ? size : undefined}>
      {body ?? (
        <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-lg bg-neutral-subtle text-md text-neutral-muted">
          <ImageOffIcon className="size-5" aria-hidden />
          {unavailableText}
        </div>
      )}
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}
