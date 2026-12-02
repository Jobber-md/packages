import type { Mark, Node } from '@tiptap/pm/model';
import { renderToReactElement } from '@tiptap/static-renderer/pm/react';
import { ImageOffIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import {
  ImageSize,
  isVideoLink,
  LINK_PROTOCOLS,
  MarkName,
  MediaNode,
  NodeName,
  VideoProvider,
  videoEmbedSrc,
} from '../document/index.js';
import { richTextExtensions, sound } from '../schema/index.js';
import type { JSONContent } from '../schema/index.js';
import { headingIds } from './headings.js';

/*
 * Tiptap's static renderer over the editor's own list of extensions: a node
 * or mark looks as its `renderHTML` says, so a new one shows here as soon as
 * it is in the schema. Mapped by hand only what the HTML can't say:
 *
 * - text, through `renderText` (the renderer takes `text` like any other node);
 * - links, only for http(s) and mailto, opening in a new tab;
 * - headings, with an id from their text (`headings.ts`), for a page's contents;
 * - images and video: from `media` (file id → a link the app got for it), a file
 *   without a link shows as unavailable; YouTube and Vimeo in their
 *   privacy-friendly players.
 *
 * A node or mark outside the schema loses its style, never its text.
 */

// Every feature on: a text written with fewer reads the same.
const extensions = richTextExtensions();

export interface RichTextRender {
  /** What a run of text shows; the text itself without it. */
  renderText?: ((text: string) => ReactNode) | undefined;
  /** Links to the text's uploaded files, by file id. */
  media: Record<string, string>;
  /** In place of an image or video without a link. */
  unavailableText: ReactNode;
}

interface NodeProps {
  node: Node;
  children?: ReactNode;
}

interface MarkProps {
  mark: Mark;
  children?: ReactNode;
}

export function renderRichText(doc: JSONContent, render: RichTextRender): ReactNode {
  const idOf = headingIds();
  // The renderer's mappings are components, which React may render more than once (twice
  // in development): a heading takes its id the first time and keeps it, or the next "Step"
  // would count itself. The first renders go in document order, as `articleHeadings` counts.
  const ids = new WeakMap<Node, string>();

  const headingId = (node: Node) => {
    let id = ids.get(node);

    if (id === undefined) {
      id = idOf(node.textContent);
      ids.set(node, id);
    }

    return id;
  };

  return renderToReactElement({
    extensions,
    content: { ...sound(doc), type: 'doc' },
    options: {
      nodeMapping: {
        [NodeName.Text]: ({ node }: NodeProps) =>
          render.renderText ? render.renderText(node.text ?? '') : (node.text ?? ''),
        [NodeName.Heading]: ({ node, children }: NodeProps) => {
          const Tag = node.attrs['level'] === 3 ? 'h3' : 'h2';

          return <Tag id={headingId(node)}>{children}</Tag>;
        },
        [MediaNode.Image]: ({ node }: NodeProps) => mediaFigure(node, render),
        [MediaNode.Video]: ({ node }: NodeProps) => mediaFigure(node, render),
        [MediaNode.Embed]: ({ node }: NodeProps) => mediaFigure(node, render),
      },
      markMapping: { [MarkName.Link]: SafeLink },
      unhandledNode: ({ children }: NodeProps) => children,
      unhandledMark: ({ children }: MarkProps) => children,
    },
  });
}

function SafeLink({ mark, children }: MarkProps) {
  const href = safeHref(mark.attrs['href']);

  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer nofollow">
      {children}
    </a>
  ) : (
    children
  );
}

function safeHref(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }

  try {
    const url = new URL(value);

    return (LINK_PROTOCOLS as readonly string[]).includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function mediaFigure(node: Node, render: RichTextRender): ReactNode {
  const attrs = node.attrs;
  const name = node.type.name;
  const caption = text(attrs['caption']);
  const fileId = text(attrs['fileId']);
  const url = fileId ? render.media[fileId] : undefined;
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
          {render.unavailableText}
        </div>
      )}
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}
