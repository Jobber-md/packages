/*
 * The names a stored document is made of (Tiptap JSON), for code that reads or checks it
 * without Tiptap: a zod schema in an API, a script over a database. They are the schema's
 * own names (`/schema` builds its nodes on them), so changing one here changes what is
 * stored, and every text saved before reads no more. They never change.
 */

/** Every node of the schema, by its stored `type`. */
export const NodeName = {
  Doc: 'doc',
  Paragraph: 'paragraph',
  Text: 'text',
  HardBreak: 'hardBreak',
  Heading: 'heading',
  Blockquote: 'blockquote',
  BulletList: 'bulletList',
  OrderedList: 'orderedList',
  ListItem: 'listItem',
  CodeBlock: 'codeBlock',
  HorizontalRule: 'horizontalRule',
  Table: 'table',
  TableRow: 'tableRow',
  TableCell: 'tableCell',
  TableHeader: 'tableHeader',
  Image: 'image',
  Video: 'video',
  Embed: 'videoEmbed',
} as const;
export type NodeName = (typeof NodeName)[keyof typeof NodeName];

/**
 * Every mark of the schema, in the schema's order (Tiptap puts the link first, by its
 * priority): ProseMirror stores a text's marks in it.
 */
export const MarkName = {
  Link: 'link',
  Bold: 'bold',
  Code: 'code',
  Highlight: 'highlight',
  Italic: 'italic',
  Strike: 'strike',
  Underline: 'underline',
} as const;
export type MarkName = (typeof MarkName)[keyof typeof MarkName];

/** The levels a heading takes: a page's title is its h1, so a text starts at 2. */
export const HEADING_LEVELS = [2, 3] as const;
export type HeadingLevel = (typeof HEADING_LEVELS)[number];

/**
 * Images and video. An uploaded image or video keeps its file's id, never a link: the app
 * gives the reader a link for each id (`TextView`'s `media`). A YouTube or Vimeo video is an
 * embed with the video's id.
 */
export const MediaNode = {
  /** attrs: `fileId`, `alt`, `caption`, `size` (`ImageAttributes`). */
  Image: NodeName.Image,
  /** attrs: `fileId`, `caption` (`VideoAttributes`). */
  Video: NodeName.Video,
  /** attrs: `provider`, `videoId`, `caption` (`EmbedAttributes`). */
  Embed: NodeName.Embed,
} as const;
export type MediaNode = (typeof MediaNode)[keyof typeof MediaNode];

/** How wide an image is shown: a small inset, the text's width, or the full sheet. */
export const ImageSize = {
  Small: 'small',
  Medium: 'medium',
  Full: 'full',
} as const;
export type ImageSize = (typeof ImageSize)[keyof typeof ImageSize];

/**
 * What an uploaded file's node holds. `uploadId` marks a node whose file is still going up;
 * the editor clears it when the upload ends, so a stored text has it only if it was saved
 * mid-upload (`fileId` is null then).
 */
export interface FileAttributes {
  fileId: string | null;
  uploadId?: string | null;
  caption: string;
}

export interface ImageAttributes extends FileAttributes {
  alt: string;
  size: ImageSize;
}

export type VideoAttributes = FileAttributes;

export interface EmbedAttributes {
  provider: VideoProvider | null;
  videoId: string | null;
  caption: string;
}

/** The players a video can be embedded from. */
export const VideoProvider = {
  YouTube: 'youtube',
  Vimeo: 'vimeo',
} as const;
export type VideoProvider = (typeof VideoProvider)[keyof typeof VideoProvider];
