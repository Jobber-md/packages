import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@jobber-space/components/utils';

import type { JSONContent } from '../schema/index.js';
import { renderRichText } from './render.js';

export interface TextViewProps extends ComponentProps<'div'> {
  doc: JSONContent;
  /**
   * What a run of text shows: by default the text itself. For a marker of the app's own
   * in the words (a gap to fill), which becomes what this returns.
   */
  renderText?: (text: string) => ReactNode;
  /** Links to the text's uploaded files, by file id. */
  media?: Record<string, string>;
  /** In place of an image or video without a link in `media`. */
  unavailableText?: ReactNode;
}

/**
 * A text written in `TextEditor` (Tiptap JSON), rendered as plain React: no editor shipped
 * to readers, and a server component as well as a client one.
 */
export function TextView({
  doc,
  renderText,
  media,
  unavailableText = 'This image or video is unavailable.',
  className,
  ...props
}: TextViewProps) {
  return (
    <div data-slot="text-view" className={cn('prose-article text-neutral', className)} {...props}>
      {renderRichText(doc, { renderText, media: media ?? {}, unavailableText })}
    </div>
  );
}
