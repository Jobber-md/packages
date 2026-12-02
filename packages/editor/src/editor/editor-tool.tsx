'use client';

import type { ReactElement, ReactNode } from 'react';

import { KbdShortcut } from '@jobber-space/components/kbd';
import { Tooltip, TooltipContent, TooltipTrigger } from '@jobber-space/components/tooltip';

export interface EditorToolProps {
  /** Its name: the control's `aria-label` and its tooltip. */
  label: string;
  /** Its keys, as `KbdShortcut` takes them (`'mod+b'`), shown in the tooltip. */
  shortcut?: string;
  /** The control, bare: a `Toggle` for a format, a `ToolbarButton` for an action. */
  render: ReactElement;
  /** Its icon. */
  children: ReactNode;
}

/**
 * A control of the editor's toolbar: an icon, named by its tooltip, which also
 * says its shortcut. 28px under a mouse, 36px under a finger.
 */
export function EditorTool({ label, shortcut, render, children }: EditorToolProps) {
  return (
    <Tooltip type="label">
      <TooltipTrigger
        render={render}
        aria-label={label}
        className="size-7 min-w-0 px-0 pointer-coarse:size-9"
        // Keeps the selection in the text while the mouse presses the control.
        onMouseDown={(event) => event.preventDefault()}
      >
        {children}
      </TooltipTrigger>
      <TooltipContent>
        {label} {shortcut ? <KbdShortcut shortcut={shortcut} aria-hidden /> : null}
      </TooltipContent>
    </Tooltip>
  );
}
