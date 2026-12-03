import { Extension, findParentNode } from '@tiptap/core';
import { GapCursor } from '@tiptap/pm/gapcursor';
import { TextSelection } from '@tiptap/pm/state';
import type { Selection } from '@tiptap/pm/state';

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    tableExit: {
      /** Puts the cursor just after the table it is in; outside a table, does nothing. */
      leaveTable: () => ReturnType;
    };
  }
}

/**
 * The way out of a table from the keyboard. In a table Tab goes to the next cell
 * and adds a row in the last one, Shift+Tab goes back, as in Word and Google Docs
 * (TableKit). Escape puts the cursor after the table: from there Tab leaves the
 * text, as it does anywhere outside a table or a list. The arrows leave it too.
 */
export const TableExit = Extension.create({
  name: 'tableExit',

  addCommands() {
    return {
      leaveTable:
        () =>
        ({ state, tr, dispatch }) => {
          const table = findParentNode((node) => node.type.name === 'table')(state.selection);

          if (!table) {
            return false;
          }

          if (dispatch) {
            const $after = tr.doc.resolve(table.pos + table.node.nodeSize);
            const next = $after.nodeAfter;
            let selection: Selection;

            // The paragraph after it (the trailing node keeps one after the last table);
            // before a picture, a rule or another table, the gap; else the first text
            // of what follows (a list, a quote).
            if (next?.isTextblock) {
              selection = TextSelection.create(tr.doc, $after.pos + 1);
            } else if (!next || next.isAtom || next.type.name === 'table') {
              selection = new GapCursor($after);
            } else {
              selection = TextSelection.near($after, 1);
            }

            dispatch(tr.setSelection(selection).scrollIntoView());
          }

          return true;
        },
    };
  },

  addKeyboardShortcuts() {
    return {
      Escape: () => this.editor.commands.leaveTable(),
    };
  },
});
