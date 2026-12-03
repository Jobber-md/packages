'use client';

import type { Editor } from '@tiptap/core';
import { useEditorState } from '@tiptap/react';
import {
  BoldIcon,
  HighlighterIcon,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  ListOrderedIcon,
  Redo2Icon,
  Undo2Icon,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import { PopoverTrigger } from '@jobber-space/components/popover';
import type { PopoverController } from '@jobber-space/components/popover';
import { Toggle } from '@jobber-space/components/toggle';
import { ToolbarButton } from '@jobber-space/components/toolbar';

import { MarkName, NodeName } from '../document/index.js';
import { useEditorTexts } from './editor-context.js';
import type { BaseEditorTexts } from './editor-texts.js';
import { EditorTool } from './editor-tool.js';

/*
 * The tools every editor has: emphasis, the link and lists, and undo and redo at the end of
 * the toolbar.
 */

/** The tools every editor has, by the names its `toolbar` takes. */
export type BaseToolName = 'bold' | 'italic' | 'highlight' | 'link' | 'bulletList' | 'orderedList';

interface Format {
  /** The node or mark it sets. */
  name: string;
  text: keyof BaseEditorTexts & BaseToolName;
  shortcut: string;
  icon: LucideIcon;
  toggle: (editor: Editor) => void;
}

const formats: Record<Exclude<BaseToolName, 'link'>, Format> = {
  bold: {
    name: MarkName.Bold,
    text: 'bold',
    shortcut: 'mod+b',
    icon: BoldIcon,
    toggle: (editor) => editor.chain().focus().toggleBold().run(),
  },
  italic: {
    name: MarkName.Italic,
    text: 'italic',
    shortcut: 'mod+i',
    icon: ItalicIcon,
    toggle: (editor) => editor.chain().focus().toggleItalic().run(),
  },
  highlight: {
    name: MarkName.Highlight,
    text: 'highlight',
    shortcut: 'mod+shift+h',
    icon: HighlighterIcon,
    toggle: (editor) => editor.chain().focus().toggleHighlight().run(),
  },
  bulletList: {
    name: NodeName.BulletList,
    text: 'bulletList',
    shortcut: 'mod+shift+8',
    icon: ListIcon,
    toggle: (editor) => editor.chain().focus().toggleBulletList().run(),
  },
  orderedList: {
    name: NodeName.OrderedList,
    text: 'orderedList',
    shortcut: 'mod+shift+7',
    icon: ListOrderedIcon,
    toggle: (editor) => editor.chain().focus().toggleOrderedList().run(),
  },
};

export const baseToolNames: readonly string[] = [...Object.keys(formats), 'link'];

interface ToolProps {
  editor: Editor | null;
}

function FormatTool({ editor, format }: ToolProps & { format: Format }) {
  const texts = useEditorTexts();
  const pressed = useEditorState({
    editor,
    selector: ({ editor: current }) => current?.isActive(format.name) ?? false,
  });
  const Icon = format.icon;

  return (
    <EditorTool
      label={texts[format.text]}
      shortcut={format.shortcut}
      render={
        <Toggle
          pressed={pressed ?? false}
          onPressedChange={() => {
            if (editor) {
              format.toggle(editor);
            }
          }}
        />
      }
    >
      <Icon aria-hidden />
    </EditorTool>
  );
}

export interface BaseToolProps extends ToolProps {
  name: BaseToolName;
  /** The link's form, which the link button opens. */
  link: PopoverController;
}

export function BaseTool({ editor, name, link }: BaseToolProps) {
  const texts = useEditorTexts();

  return name === 'link' ? (
    <EditorTool
      label={texts.link}
      shortcut="mod+k"
      render={<ToolbarButton render={<PopoverTrigger controller={link} />} />}
    >
      <LinkIcon aria-hidden />
    </EditorTool>
  ) : (
    <FormatTool editor={editor} format={formats[name]} />
  );
}

/** Undo and redo. Off with nothing to undo, they stay reachable: the tooltip still says what they are. */
export function HistoryTools({ editor }: ToolProps) {
  const texts = useEditorTexts();
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) =>
      current ? { undo: current.can().undo(), redo: current.can().redo() } : null,
  });

  return (
    <div className="ms-auto flex gap-0.5">
      <EditorTool
        label={texts.undo}
        shortcut="mod+z"
        render={
          <ToolbarButton
            disabled={!state?.undo}
            focusableWhenDisabled
            onClick={() => editor?.chain().focus().undo().run()}
          />
        }
      >
        <Undo2Icon aria-hidden />
      </EditorTool>
      <EditorTool
        label={texts.redo}
        shortcut="mod+shift+z"
        render={
          <ToolbarButton
            disabled={!state?.redo}
            focusableWhenDisabled
            onClick={() => editor?.chain().focus().redo().run()}
          />
        }
      >
        <Redo2Icon aria-hidden />
      </EditorTool>
    </div>
  );
}
