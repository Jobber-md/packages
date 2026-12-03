import { Extension } from '@tiptap/core';
import type { Editor, Extensions } from '@tiptap/core';
import { ListKeymap } from '@tiptap/extension-list';
import { Dropcursor, Gapcursor, Placeholder, TrailingNode, UndoRedo } from '@tiptap/extensions';

import { PastedContent } from './pasted-content.js';
import type { PastedContentOptions } from './pasted-content.js';

export interface EditingExtensionsOptions extends PastedContentOptions {
  placeholder: string;
  /** Mod+K in the text: opens the link's form. */
  onLinkShortcut: (editor: Editor) => void;
}

/** Mod+K adds or changes a link, as in Word and Google Docs; outside the text it is the app's again. */
const LinkShortcut = Extension.create<{ open: (editor: Editor) => void }>({
  name: 'linkShortcut',

  addOptions() {
    return { open: () => {} };
  },

  addKeyboardShortcuts() {
    return {
      // Handled: an app's own Mod+K that skips a handled key (a search) doesn't open too.
      'Mod-k': () => {
        this.options.open(this.editor);
        return true;
      },
    };
  },
});

/**
 * What only editing needs: no nodes or marks, so neither the schema nor the reader
 * has it. Goes before the document's extensions, whose key handling comes first.
 */
export function editingExtensions({
  placeholder,
  onLoss,
  rules,
  onLinkShortcut,
}: EditingExtensionsOptions): Extensions {
  return [
    Dropcursor,
    Gapcursor,
    UndoRedo,
    ListKeymap,
    TrailingNode,
    Placeholder.configure({ placeholder }),
    PastedContent.configure({ onLoss, rules }),
    LinkShortcut.configure({ open: onLinkShortcut }),
  ];
}
