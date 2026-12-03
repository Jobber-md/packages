export { createTextEditor } from './editor/create-text-editor.js';
export type {
  CreatedTextEditorProps,
  CreateTextEditorOptions,
} from './editor/create-text-editor.js';
export type { BaseToolName } from './editor/base-tools.js';
export { useEditorLocale, useEditorTexts } from './editor/editor-context.js';
export { defineEditorFeature } from './editor/editor-feature.js';
export type {
  EditorFeature,
  EditorFeatureContext,
  EditorFeaturePart,
  EditorFeatureProviderProps,
  EditorToolsProps,
} from './editor/editor-feature.js';
export type {
  BaseEditorTexts,
  EditorTexts,
  HeadingsTexts,
  MediaTexts,
  QuotesTexts,
  TablesTexts,
} from './editor/editor-texts.js';
export { EditorTool } from './editor/editor-tool.js';
export type { EditorToolProps } from './editor/editor-tool.js';
export type { PasteLoss } from './editor/pasted-content.js';
export { TextEditor } from './editor/text-editor.js';
export type { TextEditorProps } from './editor/text-editor.js';
export type { ToolbarItem } from './editor/toolbar.js';
export { defaultEditorTexts } from './features/default-texts.js';
export { headings } from './features/headings.js';
export { media } from './features/media.js';
export type { MediaProps } from './features/media.js';
export { quotes } from './features/quotes.js';
export { tables } from './features/tables.js';
export type { MediaAccept, MediaKind, TextEditorMedia } from './media/index.js';
export type { JSONContent, RichTextFeatures, TextFeature, TextSchema } from './schema/index.js';
/** What a feature's node views and tools are made of: the same Tiptap as the editor's. */
export {
  NodeViewContent,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  useEditorState,
} from '@tiptap/react';
export type { Editor, ReactNodeViewProps } from '@tiptap/react';
