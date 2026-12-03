import type { Node } from '@tiptap/pm/model';

import { NodeName } from '../document/index.js';
import { headings as headingsSchema } from '../schema/index.js';
import { headingIds } from './headings.js';
import { defineViewFeature } from './view-feature.js';
import type { NodeViewProps, ViewFeature } from './view-feature.js';

/** Headings, with an id from their text (`headings.ts`), for a page's contents. */
export function headings(): ViewFeature<'headings'> {
  return defineViewFeature(headingsSchema(), {
    nodes: () => {
      const idOf = headingIds();
      // The renderer's mappings are components, which React may render more than once (twice
      // in development): a heading takes its id the first time and keeps it, or the next "Step"
      // would count itself. The first renders go in document order, as `articleHeadings` counts.
      const ids = new WeakMap<Node, string>();

      const headingId = (node: Node) => {
        let id = ids.get(node);

        if (id === undefined) {
          id = idOf(node.textContent);
          ids.set(node, id);
        }

        return id;
      };

      return {
        [NodeName.Heading]: ({ node, children }: NodeViewProps) => {
          const Tag = node.attrs['level'] === 3 ? 'h3' : 'h2';

          return <Tag id={headingId(node)}>{children}</Tag>;
        },
      };
    },
  });
}
