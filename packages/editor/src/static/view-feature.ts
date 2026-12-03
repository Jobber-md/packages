import type { Mark, Node } from '@tiptap/pm/model';
import type { ComponentType, ReactNode } from 'react';

import type { TextFeature } from '../schema/index.js';

export interface NodeViewProps {
  node: Node;
  children?: ReactNode;
}

export interface MarkViewProps {
  mark: Mark;
  children?: ReactNode;
}

/**
 * A feature's look in the reader, where its `renderHTML` isn't enough: by the node's or the
 * mark's name, made anew for each text from the reader's props. React may render a part more
 * than once, so what it counts it keeps by the node.
 */
export interface ViewFeaturePart<Props extends object = object> {
  /** The names of the props it takes, which the reader's element doesn't. */
  props?: readonly (keyof Props & string)[];
  nodes?: (props: Props) => Record<string, ComponentType<NodeViewProps>>;
  marks?: (props: Props) => Record<string, ComponentType<MarkViewProps>>;
}

/** A feature with its part in the reader. */
export interface ViewFeature<
  Name extends string = string,
  Props extends object = object,
> extends TextFeature<Name> {
  /** Types alone: what the feature takes. */
  readonly types?: { props: Props };
  /** @internal */
  readonly view: ErasedViewPart;
}

/** The part without its types: what calls it gives it the props it was declared with. */
// oxlint-disable-next-line typescript/no-explicit-any -- the parts of one list differ in it.
export type ErasedViewPart = ViewFeaturePart<any>;

/** A feature a reader may take: with a part of its own, or its schema alone. */
export type AnyViewFeature = TextFeature | ViewFeature<string, object>;

/**
 * A feature's look in the reader, added to its schema (`defineFeature`). Without one a node
 * looks as its `renderHTML` says. Call it once, outside components.
 */
export function defineViewFeature<const Name extends string, Props extends object = object>(
  feature: TextFeature<Name>,
  part: ViewFeaturePart<Props>,
): ViewFeature<Name, Props> {
  return { ...feature, view: part };
}

export function viewPart(feature: TextFeature): ErasedViewPart | undefined {
  return (feature as Partial<ViewFeature>).view;
}

type UnionToIntersection<Union> = (Union extends unknown ? (value: Union) => void : never) extends (
  value: infer Intersection,
) => void
  ? Intersection
  : never;

/** What a reader's features take as props, together. */
export type ViewFeatureProps<Features extends readonly AnyViewFeature[]> = UnionToIntersection<
  | object
  | {
      [K in keyof Features]: Features[K] extends ViewFeature<string, infer Props> ? Props : object;
    }[number]
>;
