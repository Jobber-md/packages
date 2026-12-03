import type { Extensions } from '@tiptap/core';
import type { Mark, Node } from '@tiptap/pm/model';
import { renderToReactElement } from '@tiptap/static-renderer/pm/react';
import type { ReactNode } from 'react';

import { LINK_PROTOCOLS, MarkName, NodeName } from '../document/index.js';
import { featureExtensions } from '../schema/extensions.js';
import { sound } from '../schema/index.js';
import type { JSONContent, TextFeature } from '../schema/index.js';
import { viewPart } from './view-feature.js';
import type { MarkViewProps, NodeViewProps } from './view-feature.js';

/*
 * Tiptap's static renderer over the editor's own list of extensions: a node
 * or mark looks as its `renderHTML` says, so a new one shows here as soon as
 * it is in the schema. Mapped by hand only what the HTML can't say:
 *
 * - text, through `renderText` (the renderer takes `text` like any other node);
 * - links, only for http(s) and mailto, opening in a new tab;
 * - what a feature's view says of its own nodes and marks.
 *
 * A node or mark outside the schema loses its style, never its text.
 */

export interface ViewRender {
  features: readonly TextFeature[];
  /** The features' extensions, in the schema's order. */
  extensions: Extensions;
  /** The reader's props, for its features' views. */
  props: object;
  renderText: ((text: string) => ReactNode) | undefined;
}

/** The features' extensions, made once for a reader. */
export function viewExtensions(features: readonly TextFeature[]): Extensions {
  return featureExtensions(features);
}

export function renderView(
  doc: JSONContent,
  { features, extensions, props, renderText }: ViewRender,
): ReactNode {
  const parts = features.flatMap((feature) => viewPart(feature) ?? []);

  return renderToReactElement({
    extensions,
    content: { ...sound(doc), type: 'doc' },
    options: {
      nodeMapping: {
        [NodeName.Text]: ({ node }: { node: Node }) =>
          renderText ? renderText(node.text ?? '') : (node.text ?? ''),
        ...Object.assign({}, ...parts.map((part) => part.nodes?.(props))),
      },
      markMapping: {
        [MarkName.Link]: SafeLink,
        ...Object.assign({}, ...parts.map((part) => part.marks?.(props))),
      },
      unhandledNode: ({ children }: NodeViewProps) => children,
      unhandledMark: ({ children }: MarkViewProps) => children,
    },
  });
}

function SafeLink({ mark, children }: { mark: Mark; children?: ReactNode }) {
  const href = safeHref(mark.attrs['href']);

  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer nofollow">
      {children}
    </a>
  ) : (
    children
  );
}

function safeHref(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }

  try {
    const url = new URL(value);

    return (LINK_PROTOCOLS as readonly string[]).includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}
