import {
  createTextSchema,
  defineFeature,
  headings,
  media,
  mergeAttributes,
  Node,
  quotes,
  tables,
} from '@jobber-space/editor/schema';

/*
 * A feature of the app's own, its schema: no React and no DOM, so a server may check stored
 * texts with it. Its tool is in `callout-editor.tsx`, its look in `callout-view.tsx`.
 */

const CalloutNode = Node.create({
  name: 'callout',
  group: 'block',
  content: 'block+',
  defining: true,

  addAttributes() {
    return {
      tone: {
        default: 'note',
        parseHTML: (element) => (element.dataset['callout'] === 'warning' ? 'warning' : 'note'),
        renderHTML: ({ tone }) => ({ 'data-callout': tone }),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'aside[data-callout]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['aside', mergeAttributes(HTMLAttributes), 0];
  },
});

export const callout = defineFeature({ name: 'callout', extensions: [CalloutNode] });

/** The kind of text the demo writes: the one list its editor, its reader and its check share. */
export const script = createTextSchema({
  features: [headings(), quotes(), tables(), media(), callout],
});

/** The same without the callout: what an app that doesn't know it makes of a stored text. */
export const plainScript = createTextSchema({
  features: [headings(), quotes(), tables(), media()],
});
