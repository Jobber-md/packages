import { Heading } from '@tiptap/extension-heading';

import { HEADING_LEVELS } from '../../document/index.js';
import { builtInFeature } from '../features.js';
import type { TextFeature } from '../features.js';

/** Headings, levels 2 and 3. */
export function headings(): TextFeature<'headings'> {
  return builtInFeature('headings', [Heading.configure({ levels: [...HEADING_LEVELS] })]);
}
