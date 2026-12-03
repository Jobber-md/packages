import { Blockquote } from '@tiptap/extension-blockquote';

import { builtInFeature } from '../features.js';
import type { TextFeature } from '../features.js';

/** Block quotes. */
export function quotes(): TextFeature<'quotes'> {
  return builtInFeature('quotes', [Blockquote]);
}
