'use client';

import { createContext, useContext } from 'react';

import { defaultEditorTexts } from './editor-texts.js';
import type { EditorTexts } from './editor-texts.js';

/*
 * What `TextEditor` was given that its parts read: the toolbar, the link's form and the
 * media nodes, which Tiptap renders as portals under it. The value is made from the props
 * alone and the editor renders only in the browser, so it never changes after hydration.
 */

export interface EditorSettings {
  texts: EditorTexts;
  /** The `Intl` locale numbers are shown in; the page's `lang` without one. */
  locale: string | undefined;
}

export const EditorSettingsContext = createContext<EditorSettings>({
  texts: defaultEditorTexts,
  locale: undefined,
});

export function useEditorSettings(): EditorSettings {
  return useContext(EditorSettingsContext);
}

export function useEditorTexts(): EditorTexts {
  return useContext(EditorSettingsContext).texts;
}

/** Formats a number as the editor shows it: in its `locale`, else in the page's language. */
export function formatNumber(
  locale: string | undefined,
  value: number,
  options?: Intl.NumberFormatOptions,
): string {
  // The editor runs in the browser: the page's own language, as ui-sdk takes it.
  const language = locale ?? (document.documentElement.lang || undefined);

  return new Intl.NumberFormat(language, options).format(value);
}
