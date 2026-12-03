'use client';

import { useEffect } from 'react';
import type { ComponentType } from 'react';

import { checkFeatures, orderedFeatures } from '../schema/extensions.js';
import { isBuiltIn } from '../schema/features.js';
import type { TextFeature, TextSchema } from '../schema/index.js';
import { matchFeatures } from '../schema/text-schema.js';
import { BaseEditor } from './base-editor.js';
import type { BaseEditorProps, EditorSetup } from './base-editor.js';
import { editorPart } from './editor-feature.js';
import type { AnyEditorFeature, FeatureProps, FeatureTexts } from './editor-feature.js';
import { baseEditorTexts } from './editor-texts.js';
import type { BaseEditorTexts } from './editor-texts.js';
import { checkedToolbar, defaultToolbar } from './toolbar.js';
import type { ToolbarItem } from './toolbar.js';

export interface CreateTextEditorOptions<Features extends readonly AnyEditorFeature[]> {
  /** What the text may hold beyond what every text has. Their order isn't the schema's. */
  features: Features;
  /**
   * The kind of text it writes, as the reader and the check have it: features that aren't
   * exactly the schema's are an error.
   */
  schema?: TextSchema;
  /**
   * The tools in their order, with `'|'` for a line between groups; undo and redo are always
   * last. Without it, the kit's order, then the app's own features as given. A feature left
   * out has no tool, and its shortcuts still work.
   */
  toolbar?: readonly ToolbarItem<Features[number]['name']>[];
}

/** What the editor of these features takes. */
export type CreatedTextEditorProps<Features extends readonly AnyEditorFeature[]> = BaseEditorProps &
  FeatureProps<Features> & {
    /** What the editor says, over its English defaults. */
    texts?: Partial<BaseEditorTexts & FeatureTexts<Features>>;
  };

/**
 * An editor of the app's own choice of features. Call it once, outside components: each call
 * makes a component of its own, and a new one in a render would start the text anew.
 *
 * ```tsx
 * export const ArticleEditor = createTextEditor({
 *   schema: article,
 *   features: [headings(), quotes(), tables(), media()],
 * });
 * ```
 */
export function createTextEditor<const Features extends readonly AnyEditorFeature[]>({
  features,
  schema,
  toolbar,
}: CreateTextEditorOptions<Features>): ComponentType<CreatedTextEditorProps<Features>> {
  if (schema) {
    matchFeatures(features, schema, 'createTextEditor');
  }

  const setup = editorSetup(features, toolbar);
  const signature = setup.features.map(({ name }) => name).join(', ');

  function CreatedTextEditor(props: CreatedTextEditorProps<Features>) {
    useEffect(() => watchRemounts(setup, signature), []);

    return <BaseEditor setup={setup} props={props as BaseEditorProps} />;
  }

  return CreatedTextEditor;
}

/** The features and the toolbar, checked and ready for `BaseEditor`. Errors name what is wrong. */
export function editorSetup(
  given: readonly AnyEditorFeature[],
  toolbar?: readonly string[],
): EditorSetup {
  const features = orderedFeatures(checkFeatures<TextFeature>(given));
  const texts: Record<string, unknown> = { ...baseEditorTexts };

  for (const feature of features) {
    const part = editorPart(feature);

    if (!part && isBuiltIn(feature)) {
      throw new Error(
        `Feature "${feature.name}" has no editor: import it from '@jobber-space/editor', not from its /schema or /static.`,
      );
    }

    for (const [key, text] of Object.entries(part?.texts ?? {})) {
      if (key in texts) {
        throw new Error(`Feature "${feature.name}": the text "${key}" is already in the editor.`);
      }

      texts[key] = text;
    }
  }

  return {
    features,
    toolbar: toolbar ? checkedToolbar(toolbar, features) : defaultToolbar(given),
    // Every editor's are there; a feature's are read under its own type.
    texts: texts as unknown as BaseEditorTexts,
  };
}

/** A bundler writes its value in. */
declare const process: { env: { NODE_ENV?: string } };

/** How many times in a row an editor may give way to another of the same features. */
const REMOUNTS = 3;

let last: { setup: EditorSetup; signature: string; at: number } | null = null;
let remounts = 0;

/**
 * In development: an editor made in a render is a new component every time, so one of the
 * same features takes the place of another again and again, and what was typed is lost.
 */
function watchRemounts(setup: EditorSetup, signature: string): () => void {
  if (process.env.NODE_ENV === 'production') {
    return () => {};
  }

  // Two parts of one commit: the old editor's unmount and the new one's mount.
  if (last && last.setup !== setup && last.signature === signature && now() - last.at < 100) {
    remounts += 1;

    if (remounts === REMOUNTS) {
      // oxlint-disable-next-line no-console -- development only.
      console.error(
        `createTextEditor({ features: [${signature}] }) seems to be called in a render: the editor starts anew each time, and what was typed is lost. Call it once, outside components.`,
      );
    }
  } else if (last?.setup !== setup) {
    remounts = 0;
  }

  return () => {
    last = { setup, signature, at: now() };
  };
}

function now(): number {
  return performance.now();
}
