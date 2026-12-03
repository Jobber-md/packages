import { TableKit } from '@tiptap/extension-table';

import { builtInFeature } from '../features.js';
import type { TextFeature } from '../features.js';

export function tables(): TextFeature<'tables'> {
  return builtInFeature('tables', [TableKit.configure({ table: { resizable: false } })]);
}
