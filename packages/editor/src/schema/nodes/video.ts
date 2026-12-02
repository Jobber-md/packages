import { mergeAttributes, Node } from '@tiptap/core';

import { MediaNode } from '../../document/index.js';
import { blockMedia, fileAttributes } from './shared.js';

export const VideoNode = Node.create({
  name: MediaNode.Video,
  ...blockMedia,

  addAttributes() {
    return fileAttributes;
  },

  parseHTML() {
    return [{ tag: `figure[data-node="${MediaNode.Video}"]` }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['figure', mergeAttributes(HTMLAttributes, { 'data-node': MediaNode.Video })];
  },
});
