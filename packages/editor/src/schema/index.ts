/** Tiptap JSON (`{ type: 'doc', … }`), as an app stores it. */
export type { JSONContent } from '@tiptap/core';
/** What a feature's nodes and marks are made of: the same Tiptap as the editor's. */
export { Extension, Mark, mergeAttributes, Node } from '@tiptap/core';
export type { Extensions } from '@tiptap/core';

/* The kit's own features, a file each: an app has only the code of those it names. */
export { headings } from './built-in/headings.js';
export { media } from './built-in/media.js';
export { quotes } from './built-in/quotes.js';
export { tables } from './built-in/tables.js';
export { openableRichText, sound } from './document.js';
export { defineFeature } from './features.js';
export type { TextFeature, TextFeatureOptions } from './features.js';
export { Highlight } from './marks/highlight.js';
export { EmbedNode } from './nodes/embed.js';
export { ImageNode } from './nodes/image.js';
export { VideoNode } from './nodes/video.js';
export { checkStoredText, richTextExtensions, richTextFeatures } from './presets.js';
export type { RichTextExtensionsOptions, RichTextFeatures } from './presets.js';
export type { StoredTextCheck, StoredTextPath } from './stored-text.js';
export { createTextSchema } from './text-schema.js';
export type { TextSchema, TextSchemaOptions } from './text-schema.js';
