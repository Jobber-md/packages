'use client';

import { useEditorState } from '@tiptap/react';

import { Toggle } from '@jobber-space/components/toggle';

import { EditorIcon } from '../editor-icon.js';
import { useEditorTexts } from '../editor/editor-context.js';
import { defineEditorFeature } from '../editor/editor-feature.js';
import type { EditorFeature, EditorToolsProps } from '../editor/editor-feature.js';
import type { QuotesTexts } from '../editor/editor-texts.js';
import { EditorTool } from '../editor/editor-tool.js';
import { quotes as quotesSchema } from '../schema/index.js';
import { quotesTexts } from './quotes-texts.js';

function QuoteTool({ editor }: EditorToolsProps) {
  const texts = useEditorTexts<QuotesTexts>();
  const pressed = useEditorState({
    editor,
    selector: ({ editor: current }) => current?.isActive('blockquote') ?? false,
  });

  return (
    <EditorTool
      label={texts.quote}
      shortcut="mod+shift+b"
      render={
        <Toggle
          pressed={pressed ?? false}
          onPressedChange={() => editor?.chain().focus().toggleBlockquote().run()}
        />
      }
    >
      <EditorIcon name="quote" />
    </EditorTool>
  );
}

/** Block quotes. */
export function quotes(): EditorFeature<'quotes', QuotesTexts> {
  return defineEditorFeature(quotesSchema(), { texts: quotesTexts, Tools: QuoteTool });
}
