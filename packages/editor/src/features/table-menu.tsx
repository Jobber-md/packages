'use client';

import type { Editor } from '@tiptap/core';
import { useEditorState } from '@tiptap/react';

import { KbdShortcut } from '@jobber-space/components/kbd';
import {
  Menu,
  MenuCheckboxItem,
  MenuCheckboxItemIndicator,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from '@jobber-space/components/menu';
import { ToolbarButton } from '@jobber-space/components/toolbar';

import { EditorIcon } from '../editor-icon.js';
import { useEditorTexts } from '../editor/editor-context.js';
import type { EditorToolsProps } from '../editor/editor-feature.js';
import type { TablesTexts } from '../editor/editor-texts.js';
import { EditorTool } from '../editor/editor-tool.js';

/** Whether the table the cursor is in has its first row as headers. */
function hasHeaderRow(editor: Editor): boolean {
  const { $from } = editor.state.selection;

  for (let depth = $from.depth; depth > 0; depth--) {
    const node = $from.node(depth);

    if (node.type.name === 'table') {
      return node.firstChild?.firstChild?.type.name === 'tableHeader';
    }
  }

  return false;
}

/**
 * The toolbar's table button, a menu: outside a table it inserts one (3 × 3,
 * the first row headers); in a table, the way out of it, rows, columns, the
 * header row, merging and deleting. What can't be done where the cursor is, is off.
 */
export function TableMenu({ editor }: EditorToolsProps) {
  const texts = useEditorTexts<TablesTexts>();
  const table = useEditorState({
    editor,
    selector: ({ editor: current }) =>
      // Destroyed (hidden under `<Activity>`), it still has a state but no commands.
      current && !current.isDestroyed && current.isActive('table')
        ? {
            header: hasHeaderRow(current),
            deleteRow: current.can().deleteRow(),
            deleteColumn: current.can().deleteColumn(),
            merge: current.can().mergeCells(),
            split: current.can().splitCell(),
          }
        : null,
  });

  const chain = () => editor?.chain().focus();

  return (
    <Menu>
      <EditorTool label={texts.table} render={<ToolbarButton render={<MenuTrigger />} />}>
        <EditorIcon name="table" />
      </EditorTool>
      <MenuContent>
        {table ? (
          <>
            {/* Mostly to say Escape does it: the keyboard's way out of a table. */}
            <MenuItem onClick={() => chain()?.leaveTable().run()}>
              {texts.tableLeave}
              <KbdShortcut shortcut="escape" data-editor-part="shortcut" aria-hidden />
            </MenuItem>
            <MenuSeparator />
            <MenuItem onClick={() => chain()?.addRowBefore().run()}>
              {texts.tableRowBefore}
            </MenuItem>
            <MenuItem onClick={() => chain()?.addRowAfter().run()}>{texts.tableRowAfter}</MenuItem>
            <MenuItem onClick={() => chain()?.addColumnBefore().run()}>
              {texts.tableColumnBefore}
            </MenuItem>
            <MenuItem onClick={() => chain()?.addColumnAfter().run()}>
              {texts.tableColumnAfter}
            </MenuItem>
            <MenuSeparator />
            <MenuCheckboxItem
              value="header-row"
              checked={table.header}
              onCheckedChange={() => chain()?.toggleHeaderRow().run()}
            >
              {texts.tableHeaderRow}
              <MenuCheckboxItemIndicator />
            </MenuCheckboxItem>
            <MenuItem disabled={!table.merge} onClick={() => chain()?.mergeCells().run()}>
              {texts.tableMerge}
            </MenuItem>
            <MenuItem disabled={!table.split} onClick={() => chain()?.splitCell().run()}>
              {texts.tableSplit}
            </MenuItem>
            <MenuSeparator />
            <MenuItem disabled={!table.deleteRow} onClick={() => chain()?.deleteRow().run()}>
              {texts.tableDeleteRow}
            </MenuItem>
            <MenuItem disabled={!table.deleteColumn} onClick={() => chain()?.deleteColumn().run()}>
              {texts.tableDeleteColumn}
            </MenuItem>
            <MenuItem tone="danger" onClick={() => chain()?.deleteTable().run()}>
              {texts.tableDeleteTable}
            </MenuItem>
          </>
        ) : (
          <MenuItem
            onClick={() => chain()?.insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
          >
            {texts.tableInsert}
          </MenuItem>
        )}
      </MenuContent>
    </Menu>
  );
}
