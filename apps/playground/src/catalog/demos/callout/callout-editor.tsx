'use client';

import { InfoIcon, TriangleAlertIcon } from 'lucide-react';

import { Toggle } from '@jobber-space/components/toggle';
import {
  createTextEditor,
  defineEditorFeature,
  EditorTool,
  headings,
  media,
  quotes,
  tables,
  useEditorState,
  useEditorTexts,
} from '@jobber-space/editor';
import type { Editor, EditorToolsProps } from '@jobber-space/editor';
import { Extension } from '@jobber-space/editor/schema';

import { callout, plainScript, script } from './callout';

interface CalloutTexts {
  calloutNote: string;
  calloutWarning: string;
}

type Tone = 'note' | 'warning';

/** The tone of the callout the cursor is in, or null outside one. */
const toneOf = (editor: Editor): Tone | null =>
  editor.isActive('callout') ? (editor.getAttributes('callout')['tone'] as Tone) : null;

/** Puts the selection in a callout, changes its tone, or takes it out of one of that tone. */
function toggleCallout(editor: Editor, next: Tone): boolean {
  const tone = toneOf(editor);
  const chain = editor.chain().focus();

  if (tone === null) {
    return chain.wrapIn('callout', { tone: next }).run();
  }

  return tone === next
    ? chain.lift('callout').run()
    : chain.updateAttributes('callout', { tone: next }).run();
}

function CalloutTools({ editor }: EditorToolsProps) {
  const texts = useEditorTexts<CalloutTexts>();
  const tone = useEditorState({
    editor,
    selector: ({ editor: current }) => (current ? toneOf(current) : null),
  });

  const toggle = (next: Tone) => {
    if (editor) {
      toggleCallout(editor, next);
    }
  };

  return (
    <>
      <EditorTool
        label={texts.calloutNote}
        shortcut="mod+alt+n"
        render={<Toggle pressed={tone === 'note'} onPressedChange={() => toggle('note')} />}
      >
        <InfoIcon aria-hidden />
      </EditorTool>
      <EditorTool
        label={texts.calloutWarning}
        render={<Toggle pressed={tone === 'warning'} onPressedChange={() => toggle('warning')} />}
      >
        <TriangleAlertIcon aria-hidden />
      </EditorTool>
    </>
  );
}

const CalloutKeys = Extension.create({
  name: 'calloutKeys',

  addKeyboardShortcuts() {
    return {
      'Mod-Alt-n': () => toggleCallout(this.editor, 'note'),
    };
  },
});

/** A pasted `<aside>` of any site is a note. */
function fitAsides(body: HTMLElement): boolean {
  const asides = body.querySelectorAll<HTMLElement>('aside:not([data-callout])');

  for (const aside of asides) {
    aside.dataset['callout'] = 'note';
  }

  return asides.length > 0;
}

const calloutEditor = defineEditorFeature(callout, {
  texts: { calloutNote: 'Note', calloutWarning: 'Warning' },
  editing: () => [CalloutKeys],
  Tools: CalloutTools,
  paste: fitAsides,
});

/** Called once, outside components, with the features in an order of their own. */
export const ScriptEditor = createTextEditor({
  schema: script,
  features: [calloutEditor, media(), tables(), headings(), quotes()],
  toolbar: [
    'headings',
    '|',
    'bold',
    'italic',
    'highlight',
    'link',
    '|',
    'bulletList',
    'orderedList',
    'quotes',
    'callout',
    'tables',
    '|',
    'media',
  ],
});

/** The editor of an app that doesn't have the callout. */
export const PlainScriptEditor = createTextEditor({
  schema: plainScript,
  features: [headings(), quotes(), tables(), media()],
});
