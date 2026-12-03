import { baseEditorTexts } from '../editor/editor-texts.js';
import type { EditorTexts } from '../editor/editor-texts.js';
import { headingsTexts } from './headings-texts.js';
import { mediaTexts } from './media-texts.js';
import { quotesTexts } from './quotes-texts.js';
import { tablesTexts } from './tables-texts.js';

/** What `TextEditor` says: every editor's texts and those of the kit's features. */
export const defaultEditorTexts: EditorTexts = {
  ...baseEditorTexts,
  ...headingsTexts,
  ...quotesTexts,
  ...tablesTexts,
  ...mediaTexts,
};
