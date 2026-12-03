import type { ReactNode } from 'react';

import { cn } from '@jobber-space/components/utils';

import { quotes, tables } from '../schema/index.js';
import type { JSONContent } from '../schema/index.js';
import type { BaseTextViewProps } from './create-text-view.js';
import { headings } from './headings-view.js';
import { media } from './media-view.js';
import type { MediaViewProps } from './media-view.js';
import { renderView, viewExtensions } from './render.js';

// Every feature on: a text written with fewer reads the same.
const features = [headings(), quotes(), tables(), media()];

const extensions = viewExtensions(features);

export interface RichTextRender {
  /** What a run of text shows; the text itself without it. */
  renderText?: ((text: string) => ReactNode) | undefined;
  /** Links to the text's uploaded files, by file id. */
  media: Record<string, string>;
  /** In place of an image or video without a link. */
  unavailableText: ReactNode;
}

/** The text alone, for an element of the app's own. */
export function renderRichText(
  doc: JSONContent,
  { renderText, media: links, unavailableText }: RichTextRender,
): ReactNode {
  return renderView(doc, {
    features,
    extensions,
    // Nothing given is nothing shown, as it always was: the default text is `TextView`'s.
    props: { media: links, unavailableText: unavailableText ?? null },
    renderText,
  });
}

export interface TextViewProps extends BaseTextViewProps, MediaViewProps {}

/**
 * A text written in `TextEditor` (Tiptap JSON), rendered as plain React: no editor shipped
 * to readers, and a server component as well as a client one. The ready-made reader, with
 * every feature of the kit; one of some, or with the app's own, is made with `createTextView`.
 */
export function TextView({
  doc,
  renderText,
  media: links,
  unavailableText = 'This image or video is unavailable.',
  className,
  ...props
}: TextViewProps) {
  return (
    <div data-slot="text-view" className={cn('prose-article text-neutral', className)} {...props}>
      {renderRichText(doc, { renderText, media: links ?? {}, unavailableText })}
    </div>
  );
}
