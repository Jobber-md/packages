'use client';

import { useState } from 'react';

import { headings } from '../features/headings.js';
import { media } from '../features/media.js';
import type { MediaProps } from '../features/media.js';
import { quotes } from '../features/quotes.js';
import { tables } from '../features/tables.js';
import { featuresKey, richTextFeatures } from '../schema/presets.js';
import type { RichTextFeatures } from '../schema/presets.js';
import { BaseEditor } from './base-editor.js';
import type { BaseEditorProps, EditorSetup } from './base-editor.js';
import { editorSetup } from './create-text-editor.js';
import type { EditorTexts } from './editor-texts.js';

export interface TextEditorProps extends BaseEditorProps, MediaProps {
  /**
   * What the text may hold beyond paragraphs, lists, emphasis and links: every feature on
   * by default, as the editor starts. The features are its schema: check what is stored
   * against the same ones (`checkStoredText` from `/schema`).
   */
  features?: Partial<RichTextFeatures>;
  /** What the editor says, over its English defaults (`defaultEditorTexts`). */
  texts?: Partial<EditorTexts>;
}

const setups = new Map<string, EditorSetup>();

/** The setup of these switches, made once: there are sixteen at most. */
function setupOf(features: RichTextFeatures): EditorSetup {
  const key = featuresKey(features);
  let setup = setups.get(key);

  if (!setup) {
    setup = editorSetup([
      ...(features.headings ? [headings()] : []),
      ...(features.quotes ? [quotes()] : []),
      ...(features.tables ? [tables()] : []),
      ...(features.media ? [media()] : []),
    ]);
    setups.set(key, setup);
  }

  return setup;
}

/**
 * A rich text: headings, emphasis, lists, quotes, links, tables and media, kept as Tiptap
 * JSON. The ready-made editor, with every feature of the kit and a switch for each; an editor
 * of some features, or with the app's own, is made with `createTextEditor`. Uncontrolled after
 * the first render: typing goes to `onChange`, a new `defaultValue` doesn't reset it (remount
 * with a `key`). Tiptap starts in the browser, after mounting: load this without a server
 * render (`next/dynamic` with `ssr: false`), since Tiptap's React binding reads `Math.random()`
 * while rendering.
 */
export function TextEditor({ features, ...props }: TextEditorProps) {
  const [setup] = useState(() => setupOf(richTextFeatures(features)));

  return <BaseEditor setup={setup} props={props} />;
}
