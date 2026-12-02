/** Tiptap JSON (`{ type: 'doc', … }`), as an app stores it. */
export type { JSONContent } from '@tiptap/core';

export { openableRichText, sound } from './document.js';
export {
  type RichTextExtensionsOptions,
  type RichTextFeatures,
  richTextExtensions,
  richTextFeatures,
} from './extensions.js';
export { Highlight } from './marks/highlight.js';
export { EmbedNode } from './nodes/embed.js';
export { ImageNode } from './nodes/image.js';
export { VideoNode } from './nodes/video.js';
export { checkStoredText, type StoredTextCheck, type StoredTextPath } from './stored-text.js';
