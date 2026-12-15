'use client';

import { Kbd, KbdShortcut } from '@jobber-space/components/kbd';

const shortcuts = [
  { action: 'Search', keys: 'mod+k' },
  { action: 'New invoice', keys: 'mod+i' },
  { action: 'Show this list', keys: '?' },
];

export default function ShortcutList() {
  return (
    <dl className="grid w-80 grid-cols-[1fr_auto] gap-x-4 gap-y-2 text-md">
      {shortcuts.map((shortcut) => (
        <div key={shortcut.action} className="contents">
          <dt className="text-neutral">{shortcut.action}</dt>
          <dd>
            <KbdShortcut shortcut={shortcut.keys} />
          </dd>
        </div>
      ))}
      <dt className="text-neutral">Close a dialog</dt>
      <dd>
        <Kbd>Esc</Kbd>
      </dd>
    </dl>
  );
}
