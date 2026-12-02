import { mergeAttributes, Node } from '@tiptap/core';

import { ImageSize, MediaNode } from '../../document/index.js';
import { blockMedia, fileAttributes } from './shared.js';

export const ImageNode = Node.create({
  name: MediaNode.Image,
  ...blockMedia,

  addAttributes() {
    return {
      ...fileAttributes,
      alt: { default: '' },
      size: { default: ImageSize.Full },
    };
  },

  parseHTML() {
    return [{ tag: `figure[data-node="${MediaNode.Image}"]` }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['figure', mergeAttributes(HTMLAttributes, { 'data-node': MediaNode.Image })];
  },
});
