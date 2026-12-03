import type { Editor, Extensions } from '@tiptap/core';
import type { ComponentType, ReactNode } from 'react';

import { schemaNames } from '../schema/features.js';
import type { TextFeature } from '../schema/index.js';

/** What a feature's extensions are made for: one mounted editor. */
export interface EditorFeatureContext<Props, Instance> {
  /** The editor's props, as they are when it starts. */
  props: Props;
  /** What `setup` made for this editor. */
  instance: Instance;
}

export interface EditorToolsProps<Props = object> {
  /** Null until Tiptap starts: the tools are in place, with nothing to press yet. */
  editor: Editor | null;
  props: Props;
}

export interface EditorFeatureProviderProps<Props, Instance> extends EditorToolsProps<Props> {
  instance: Instance;
  children: ReactNode;
}

/** A feature's part in the editor; all of it optional. */
export interface EditorFeaturePart<
  Texts extends object = object,
  Props extends object = object,
  Instance = undefined,
> {
  /** What it says, in English: `texts` of the editor takes the same names. */
  texts?: Texts;
  /** What each mounted editor keeps for the feature, made once. */
  setup?: () => Instance;
  /**
   * The schema's extensions as the editor runs them: the same nodes and marks, with node
   * views, and what goes with them. The schema's own without it, or when it gives `null`.
   */
  extensions?: (context: EditorFeatureContext<Props, Instance>) => Extensions | null;
  /** Extensions of editing alone: no nodes, no marks. */
  editing?: (context: EditorFeatureContext<Props, Instance>) => Extensions;
  /** Its controls in the toolbar, `EditorTool`s: their place is the feature's name. */
  Tools?: ComponentType<EditorToolsProps<Props>>;
  /** Whether it has tools with these props; it does without it. */
  hasTools?: (props: Props) => boolean;
  /**
   * Makes pasted HTML fit, before ProseMirror reads it; `body` is an inert document's.
   * True when it changed something.
   */
  paste?: (body: HTMLElement) => boolean;
  /** Whether a text with these props takes images, so a paste that lost some says how to add them. */
  takesImages?: (props: Props) => boolean;
  /** Around the toolbar and the text. */
  Provider?: ComponentType<EditorFeatureProviderProps<Props, Instance>>;
}

/** A feature with its part in the editor. */
export interface EditorFeature<
  Name extends string = string,
  Texts extends object = object,
  Props extends object = object,
> extends TextFeature<Name> {
  /** Types alone: what the feature says and takes. */
  readonly types?: { texts: Texts; props: Props };
  /** @internal */
  readonly editor: ErasedEditorPart;
}

/**
 * The part without its types: what calls it gives it back the props and the instance it was
 * declared with.
 */
// oxlint-disable-next-line typescript/no-explicit-any -- the parts of one list differ in both.
export type ErasedEditorPart = EditorFeaturePart<any, any, any>;

/** A feature an editor may take: with a part of its own, or its schema alone. */
export type AnyEditorFeature = TextFeature | EditorFeature<string, object, object>;

/**
 * A feature's part in the editor, added to its schema (`defineFeature`). Call it once,
 * outside components.
 */
export function defineEditorFeature<
  const Name extends string,
  Texts extends object = object,
  Props extends object = object,
  Instance = undefined,
>(
  feature: TextFeature<Name>,
  part: EditorFeaturePart<Texts, Props, Instance>,
): EditorFeature<Name, Texts, Props> {
  return { ...feature, editor: part };
}

export function editorPart(feature: TextFeature): ErasedEditorPart | undefined {
  return (feature as Partial<EditorFeature>).editor;
}

/** A feature's extensions in the editor: the schema's nodes and marks, whoever makes them. */
export function editorExtensions(
  feature: TextFeature,
  context: EditorFeatureContext<object, unknown>,
): Extensions {
  const extensions = editorPart(feature)?.extensions?.(context);

  if (!extensions) {
    return feature.extensions;
  }

  const names = schemaNames(extensions).join(', ');
  const expected = schemaNames(feature.extensions).join(', ');

  if (names !== expected) {
    throw new Error(
      `Feature "${feature.name}": in the editor it has ${names || 'nothing'}, in its schema ${expected || 'nothing'}. They are the same nodes and marks, in the same order.`,
    );
  }

  return extensions;
}

type UnionToIntersection<Union> = (Union extends unknown ? (value: Union) => void : never) extends (
  value: infer Intersection,
) => void
  ? Intersection
  : never;

/** What an editor's features say, together. */
export type FeatureTexts<Features extends readonly AnyEditorFeature[]> = UnionToIntersection<
  | object
  | {
      [K in keyof Features]: Features[K] extends EditorFeature<string, infer Texts, object>
        ? Texts
        : object;
    }[number]
>;

/** What an editor's features take as props, together. */
export type FeatureProps<Features extends readonly AnyEditorFeature[]> = UnionToIntersection<
  | object
  | {
      [K in keyof Features]: Features[K] extends EditorFeature<string, object, infer Props>
        ? Props
        : object;
    }[number]
>;
