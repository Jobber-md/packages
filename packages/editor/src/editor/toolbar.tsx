'use client';

import { useEditorState } from '@tiptap/react';
import type { useEditor } from '@tiptap/react';
import {
  BoldIcon,
  Heading2Icon,
  Heading3Icon,
  HighlighterIcon,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  ListOrderedIcon,
  QuoteIcon,
  Redo2Icon,
  Undo2Icon,
} from 'lucide-react';

import { PopoverTrigger } from '@jobber-space/components/popover';
import type { PopoverController } from '@jobber-space/components/popover';
import { Toggle } from '@jobber-space/components/toggle';
import {
  Toolbar as ToolbarRoot,
  ToolbarButton,
  ToolbarSeparator,
} from '@jobber-space/components/toolbar';

import { MediaTools } from '../media/index.js';
import type { TextEditorMedia } from '../media/index.js';
import type { RichTextFeatures } from '../schema/index.js';
import { useEditorTexts } from './editor-context.js';
import { EditorTool } from './editor-tool.js';
import { TableMenu } from './table-menu.js';

type Editor = ReturnType<typeof useEditor>;

export interface ToolbarProps {
  editor: Editor | null;
  features: RichTextFeatures;
  /** Inside TextEditorMediaProvider, the media it was given: with the image and video tools. */
  media: TextEditorMedia | null;
  /** The link's form, which the link button opens. */
  link: PopoverController;
}

/**
 * Over the text, and in view while it scrolls (`sticky`): one Tab stop, arrows
 * between the controls. Formats are toggles, pressed where the selection has them.
 * The shortcuts are Tiptap's own.
 */
export function Toolbar({ editor, features, media, link }: ToolbarProps) {
  const texts = useEditorTexts();
  // Re-renders the toolbar on selection changes only with what it shows.
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) =>
      current
        ? {
            h2: current.isActive('heading', { level: 2 }),
            h3: current.isActive('heading', { level: 3 }),
            bold: current.isActive('bold'),
            italic: current.isActive('italic'),
            highlight: current.isActive('highlight'),
            bullet: current.isActive('bulletList'),
            ordered: current.isActive('orderedList'),
            quote: current.isActive('blockquote'),
            undo: current.can().undo(),
            redo: current.can().redo(),
          }
        : null,
  });

  const chain = () => editor?.chain().focus();

  return (
    <ToolbarRoot
      aria-label={texts.toolbar}
      // Until Tiptap starts: in its place, but nothing to press yet.
      disabled={!editor}
      className="sticky top-0 z-10 flex-wrap gap-0.5 rounded-none border-0 border-b border-neutral bg-surface-muted px-1.5 py-1"
    >
      {features.headings ? (
        <>
          <EditorTool
            label={texts.heading2}
            shortcut="mod+alt+2"
            render={
              <Toggle
                pressed={state?.h2 ?? false}
                onPressedChange={() => chain()?.toggleHeading({ level: 2 }).run()}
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
                onPressedChange={() => chain()?.toggleHeading({ level: 3 }).run()}
              />
            }
          >
            <Heading3Icon aria-hidden />
          </EditorTool>
          <ToolbarSeparator />
        </>
      ) : null}
      <EditorTool
        label={texts.bold}
        shortcut="mod+b"
        render={
          <Toggle
            pressed={state?.bold ?? false}
            onPressedChange={() => chain()?.toggleBold().run()}
          />
        }
      >
        <BoldIcon aria-hidden />
      </EditorTool>
      <EditorTool
        label={texts.italic}
        shortcut="mod+i"
        render={
          <Toggle
            pressed={state?.italic ?? false}
            onPressedChange={() => chain()?.toggleItalic().run()}
          />
        }
      >
        <ItalicIcon aria-hidden />
      </EditorTool>
      <EditorTool
        label={texts.highlight}
        shortcut="mod+shift+h"
        render={
          <Toggle
            pressed={state?.highlight ?? false}
            onPressedChange={() => chain()?.toggleHighlight().run()}
          />
        }
      >
        <HighlighterIcon aria-hidden />
      </EditorTool>
      <EditorTool
        label={texts.link}
        shortcut="mod+k"
        render={<ToolbarButton render={<PopoverTrigger controller={link} />} />}
      >
        <LinkIcon aria-hidden />
      </EditorTool>
      <ToolbarSeparator />
      <EditorTool
        label={texts.bulletList}
        shortcut="mod+shift+8"
        render={
          <Toggle
            pressed={state?.bullet ?? false}
            onPressedChange={() => chain()?.toggleBulletList().run()}
          />
        }
      >
        <ListIcon aria-hidden />
      </EditorTool>
      <EditorTool
        label={texts.orderedList}
        shortcut="mod+shift+7"
        render={
          <Toggle
            pressed={state?.ordered ?? false}
            onPressedChange={() => chain()?.toggleOrderedList().run()}
          />
        }
      >
        <ListOrderedIcon aria-hidden />
      </EditorTool>
      {features.quotes ? (
        <EditorTool
          label={texts.quote}
          shortcut="mod+shift+b"
          render={
            <Toggle
              pressed={state?.quote ?? false}
              onPressedChange={() => chain()?.toggleBlockquote().run()}
            />
          }
        >
          <QuoteIcon aria-hidden />
        </EditorTool>
      ) : null}
      {features.tables ? <TableMenu editor={editor} /> : null}
      {media ? (
        <>
          <ToolbarSeparator />
          <MediaTools editor={editor} />
        </>
      ) : null}
      <div className="ms-auto flex gap-0.5">
        <EditorTool
          label={texts.undo}
          shortcut="mod+z"
          render={
            <ToolbarButton
              // Off with nothing to undo, it stays reachable: its tooltip still says what it is.
              disabled={!state?.undo}
              focusableWhenDisabled
              onClick={() => chain()?.undo().run()}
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
              onClick={() => chain()?.redo().run()}
            />
          }
        >
          <Redo2Icon aria-hidden />
        </EditorTool>
      </div>
    </ToolbarRoot>
  );
}
