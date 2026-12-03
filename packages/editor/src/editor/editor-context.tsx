'use client';

import { createContext, useContext } from 'react';

import { baseEditorTexts } from './editor-texts.js';
import type { BaseEditorTexts } from './editor-texts.js';

/*
 * What the editor was given that its parts read: the toolbar, the link's form and the
 * media nodes, which Tiptap renders as portals under it. The value is made from the props
 * alone and the editor renders only in the browser, so it never changes after hydration.
 */

export interface EditorSettings {
  /** Every editor's, and its features' under their own names. */
  texts: BaseEditorTexts;
  /** The `Intl` locale numbers are shown in; the page's `lang` without one. */
  locale: string | undefined;
}

export const EditorSettingsContext = createContext<EditorSettings>({
  texts: baseEditorTexts,
  locale: undefined,
});

/** The editor's `locale`. */
export function useEditorLocale(): string | undefined {
  return useContext(EditorSettingsContext).locale;
}

/**
 * The editor's texts, for what is inside it. A feature reads its own with their type, which
 * the editor holds whenever it has the feature: `useEditorTexts<CalloutTexts>()`.
 */
export function useEditorTexts<Texts extends object = object>(): BaseEditorTexts & Texts {
  return useContext(EditorSettingsContext).texts as BaseEditorTexts & Texts;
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
