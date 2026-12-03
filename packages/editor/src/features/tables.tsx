'use client';

import { defineEditorFeature } from '../editor/editor-feature.js';
import type { EditorFeature } from '../editor/editor-feature.js';
import type { TablesTexts } from '../editor/editor-texts.js';
import { tables as tablesSchema } from '../schema/index.js';
import { TableExit } from './table-exit.js';
import { TableMenu } from './table-menu.js';
import { tablesTexts } from './tables-texts.js';

export function tables(): EditorFeature<'tables', TablesTexts> {
  return defineEditorFeature(tablesSchema(), {
    texts: tablesTexts,
    editing: () => [TableExit],
    Tools: TableMenu,
  });
}
