import { mergeAttributes, Node } from '@tiptap/core';

import { MediaNode } from '../../document/index.js';
import { blockMedia } from './shared.js';

export const EmbedNode = Node.create({
  name: MediaNode.Embed,
  ...blockMedia,

  addAttributes() {
    return {
      provider: { default: null },
      videoId: { default: null },
      caption: { default: '' },
    };
  },

  parseHTML() {
    return [{ tag: `figure[data-node="${MediaNode.Embed}"]` }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['figure', mergeAttributes(HTMLAttributes, { 'data-node': MediaNode.Embed })];
  },
});
