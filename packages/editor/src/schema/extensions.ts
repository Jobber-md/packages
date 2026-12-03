import type { Extensions } from '@tiptap/core';
import { Bold } from '@tiptap/extension-bold';
import { Code } from '@tiptap/extension-code';
import { CodeBlock } from '@tiptap/extension-code-block';
import { Document } from '@tiptap/extension-document';
import { HardBreak } from '@tiptap/extension-hard-break';
import { HorizontalRule } from '@tiptap/extension-horizontal-rule';
import { Italic } from '@tiptap/extension-italic';
import { Link } from '@tiptap/extension-link';
import { BulletList, ListItem, OrderedList } from '@tiptap/extension-list';
import { Paragraph } from '@tiptap/extension-paragraph';
import { Strike } from '@tiptap/extension-strike';
import { Text } from '@tiptap/extension-text';
import { Underline } from '@tiptap/extension-underline';

import { linkHref } from '../document/index.js';
import { checkedFeatures, isBuiltIn, ownFeatures, schemaNames } from './features.js';
import type { BuiltInFeatureName, TextFeature } from './features.js';
import { Highlight } from './marks/highlight.js';

/*
 * What a document is made of, in one list: the editor and the server's reader build on it,
 * and an API's own check of a stored text (a zod schema on `/document`'s names) follows it.
 * No React and no DOM here: this entry also runs in Node, and lint keeps the screens'
 * libraries out of it. How a node is edited (`extend` with a node view) and what only
 * editing needs are added in the editor's entry.
 */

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

/*
 * The kit's extensions in the schema's order, and in it the places of its features. The order
 * never changes: marks nest by it, so a stored document's marks depend on it.
 */
const order: readonly (Extensions[number] | BuiltInFeatureName)[] = [
  Bold,
  'quotes',
  BulletList,
  Code,
  CodeBlock,
  Document,
  HardBreak,
  'headings',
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
  'tables',
  'media',
];

/** What every text has: its nodes' and marks' names. */
const everyText: ReadonlySet<string> = new Set(
  schemaNames(order.filter((item) => typeof item !== 'string')),
);

/** The features, checked; an error names the one that is wrong. */
export function checkFeatures<Feature extends TextFeature>(
  features: readonly Feature[],
): readonly Feature[] {
  return checkedFeatures(features, everyText);
}

/**
 * The nodes and marks of a text with these features, in the schema's order, which doesn't
 * depend on theirs: the kit's own features stand in their places, an app's own after every
 * one of the kit's, by name. `extensionsOf` gives a feature's extensions, its schema's by
 * default: the editor takes the same nodes and marks with their node views.
 */
export function featureExtensions<Feature extends TextFeature>(
  features: readonly Feature[],
  extensionsOf: (feature: Feature) => Extensions = (feature) => feature.extensions,
): Extensions {
  return [
    ...order.flatMap((item) => {
      if (typeof item !== 'string') {
        return [item];
      }

      const feature = features.find(({ name }) => name === item);

      return feature && isBuiltIn(feature) ? extensionsOf(feature) : [];
    }),
    ...ownFeatures(features).flatMap(extensionsOf),
  ];
}

/** The order the kit's features act in: their extensions of editing alone and paste rules. */
const actingOrder: readonly string[] = [
  'headings',
  'quotes',
  'tables',
  'media',
] satisfies BuiltInFeatureName[];

/** The features in one order, the same however they are given: the kit's, then the app's by name. */
export function orderedFeatures<Feature extends TextFeature>(
  features: readonly Feature[],
): Feature[] {
  return [
    ...features
      .filter((feature) => isBuiltIn(feature))
      .toSorted((a, b) => actingOrder.indexOf(a.name) - actingOrder.indexOf(b.name)),
    ...ownFeatures(features),
  ];
}
