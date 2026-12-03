'use client';

import { useEditorState } from '@tiptap/react';
import { Heading2Icon, Heading3Icon } from 'lucide-react';

import { Toggle } from '@jobber-space/components/toggle';

import { useEditorTexts } from '../editor/editor-context.js';
import { defineEditorFeature } from '../editor/editor-feature.js';
import type { EditorFeature, EditorToolsProps } from '../editor/editor-feature.js';
import type { HeadingsTexts } from '../editor/editor-texts.js';
import { EditorTool } from '../editor/editor-tool.js';
import { headings as headingsSchema } from '../schema/index.js';
import { fitHeadings } from './fit-headings.js';
import { headingsTexts } from './headings-texts.js';

function HeadingTools({ editor }: EditorToolsProps) {
  const texts = useEditorTexts<HeadingsTexts>();
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) =>
      current
        ? {
            h2: current.isActive('heading', { level: 2 }),
            h3: current.isActive('heading', { level: 3 }),
          }
        : null,
  });

  return (
    <>
      <EditorTool
        label={texts.heading2}
        shortcut="mod+alt+2"
        render={
          <Toggle
            pressed={state?.h2 ?? false}
            onPressedChange={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
          />
        }
      >
        <Heading2Icon aria-hidden />
      </EditorTool>
      <EditorTool
        label={texts.heading3}
        shortcut="mod+alt+3"
        render={
          <Toggle
            pressed={state?.h3 ?? false}
            onPressedChange={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
          />
        }
      >
        <Heading3Icon aria-hidden />
      </EditorTool>
    </>
  );
}

/** Headings, levels 2 and 3. */
export function headings(): EditorFeature<'headings', HeadingsTexts> {
  return defineEditorFeature(headingsSchema(), {
    texts: headingsTexts,
    Tools: HeadingTools,
    paste: fitHeadings,
  });
}
