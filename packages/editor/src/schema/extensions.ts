import type { Extensions } from '@tiptap/core';
import { Blockquote } from '@tiptap/extension-blockquote';
import { Bold } from '@tiptap/extension-bold';
import { Code } from '@tiptap/extension-code';
import { CodeBlock } from '@tiptap/extension-code-block';
import { Document } from '@tiptap/extension-document';
import { HardBreak } from '@tiptap/extension-hard-break';
import { Heading } from '@tiptap/extension-heading';
import { HorizontalRule } from '@tiptap/extension-horizontal-rule';
import { Italic } from '@tiptap/extension-italic';
import { Link } from '@tiptap/extension-link';
import { BulletList, ListItem, OrderedList } from '@tiptap/extension-list';
import { Paragraph } from '@tiptap/extension-paragraph';
import { Strike } from '@tiptap/extension-strike';
import { TableKit } from '@tiptap/extension-table';
import { Text } from '@tiptap/extension-text';
import { Underline } from '@tiptap/extension-underline';

import { HEADING_LEVELS, linkHref } from '../document/index.js';
import { Highlight } from './marks/highlight.js';
import { EmbedNode } from './nodes/embed.js';
import { ImageNode } from './nodes/image.js';
import { VideoNode } from './nodes/video.js';

/*
 * What a document is made of, in one list: the editor and the server's reader build on it,
 * and an API's own check of a stored text (a zod schema on `/document`'s names) follows it.
 * No React and no DOM here: this entry also runs in Node, and lint keeps the screens'
 * libraries out of it. How a node is edited (`extend` with a node view) and what only
 * editing needs are added in the editor's entry.
 */

const mediaNodes: Extensions = [ImageNode, VideoNode, EmbedNode];

/** A pasted link keeps its address as the reader opens it: `www.…` becomes https. */
const SafeLink = Link.extend({
  addAttributes() {
    const attributes = this.parent?.() ?? {};

    return {
      ...attributes,
      href: {
        ...attributes['href'],
        parseHTML: (element: HTMLElement) => linkHref(element.getAttribute('href') ?? ''),
      },
    };
  },
});

/** What a text may hold beyond what every text has. */
export interface RichTextFeatures {
  /** Headings, levels 2 and 3. */
  headings: boolean;
  /** Block quotes. */
  quotes: boolean;
  tables: boolean;
  /** Images, videos and YouTube or Vimeo embeds. */
  media: boolean;
}

/**
 * The features a text has: those given, and every other on. The features are a schema: a
 * text is checked against the same ones it was written with, and turning one off leaves the
 * texts already using it unopenable (`checkStoredText` finds them first).
 */
export function richTextFeatures(features: Partial<RichTextFeatures> = {}): RichTextFeatures {
  return {
    headings: features.headings ?? true,
    quotes: features.quotes ?? true,
    tables: features.tables ?? true,
    media: features.media ?? true,
  };
}

export interface RichTextExtensionsOptions {
  /** What the text may hold; every feature on by default. */
  features?: Partial<RichTextFeatures> | undefined;
  /** The media nodes, when `features.media` is on: by default as described here. */
  media?: Extensions | undefined;
}

/**
 * The nodes and marks of a text with these features. The order is the schema's, and marks
 * nest by it, so a stored document's marks depend on it: it never changes.
 */
export function richTextExtensions({
  features: given,
  media = mediaNodes,
}: RichTextExtensionsOptions = {}): Extensions {
  const features = richTextFeatures(given);

  return [
    Bold,
    ...(features.quotes ? [Blockquote] : []),
    BulletList,
    Code,
    CodeBlock,
    Document,
    HardBreak,
    ...(features.headings ? [Heading.configure({ levels: [...HEADING_LEVELS] })] : []),
    Highlight,
    HorizontalRule,
    Italic,
    ListItem,
    // `protocols` is for schemes linkify doesn't know: http(s) and mailto it does, and
    // registering them again warns in the console when a page has a second editor.
    SafeLink.configure({
      openOnClick: false,
      autolink: true,
      defaultProtocol: 'https',
      // What the reader opens: typed, autolinked or pasted.
      isAllowedUri: (url) => linkHref(url) !== null,
    }),
    OrderedList,
    Paragraph,
    Strike,
    Text,
    Underline,
    ...(features.tables ? [TableKit.configure({ table: { resizable: false } })] : []),
    ...(features.media ? media : []),
  ];
}
