'use client';

import type { Editor } from '@tiptap/core';

import type { PopoverController } from '@jobber-space/components/popover';
import { Toolbar as ToolbarRoot, ToolbarSeparator } from '@jobber-space/components/toolbar';

import type { TextFeature } from '../schema/index.js';
import { BaseTool, baseToolNames, HistoryTools } from './base-tools.js';
import type { BaseToolName } from './base-tools.js';
import { useEditorTexts } from './editor-context.js';
import { editorPart } from './editor-feature.js';

/** A line between two groups of tools. */
export const TOOLBAR_SEPARATOR = '|';

/** A tool of every editor, a feature's tools by its name, or a line between two groups. */
export type ToolbarItem<FeatureName extends string = string> =
  | BaseToolName
  | FeatureName
  | typeof TOOLBAR_SEPARATOR;

/** The kit's tools in their order, each shown when the editor has it. */
const kitOrder = [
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
  'tables',
  '|',
  'media',
] as const;

/** The toolbar of an editor that doesn't say its own: the kit's order, then the app's features as given. */
export function defaultToolbar(features: readonly TextFeature[]): string[] {
  const own = features
    .filter((feature) => !(kitOrder as readonly string[]).includes(feature.name))
    .map(({ name }) => name);

  return [
    ...kitOrder.filter(
      (item) =>
        item === TOOLBAR_SEPARATOR ||
        baseToolNames.includes(item) ||
        features.some(({ name }) => name === item),
    ),
    TOOLBAR_SEPARATOR,
    ...own,
  ];
}

/** The toolbar as given, checked: each tool known and once. Errors name it. */
export function checkedToolbar(
  toolbar: readonly string[],
  features: readonly TextFeature[],
): readonly string[] {
  const seen = new Set<string>();

  for (const item of toolbar) {
    if (item === TOOLBAR_SEPARATOR) {
      continue;
    }

    if (seen.has(item)) {
      throw new Error(`The toolbar has "${item}" twice.`);
    }

    seen.add(item);

    if (!baseToolNames.includes(item) && !features.some(({ name }) => name === item)) {
      throw new Error(`The toolbar has "${item}", which is neither a tool nor a feature given.`);
    }
  }

  return toolbar;
}

export interface ToolbarProps {
  editor: Editor | null;
  /** The editor's own props, for its features' tools. */
  props: object;
  features: readonly TextFeature[];
  items: readonly string[];
  /** The link's form, which the link button opens. */
  link: PopoverController;
}

/**
 * Over the text, and in view while it scrolls (`sticky`): one Tab stop, arrows
 * between the controls. Formats are toggles, pressed where the selection has them.
 * The shortcuts are Tiptap's own. Each tool follows the editor for what it shows alone.
 */
export function Toolbar({ editor, props, features, items, link }: ToolbarProps) {
  const texts = useEditorTexts();

  const shown = items.filter((item) => {
    if (item === TOOLBAR_SEPARATOR || baseToolNames.includes(item)) {
      return true;
    }

    const part = partOf(features, item);

    return part?.Tools !== undefined && (part.hasTools?.(props) ?? true);
  });

  return (
    <ToolbarRoot
      aria-label={texts.toolbar}
      // Until Tiptap starts: in its place, but nothing to press yet.
      disabled={!editor}
      className="sticky top-0 z-10 flex-wrap gap-0.5 rounded-none border-0 border-b border-neutral bg-surface-muted px-1.5 py-1"
    >
      {shown.map((item, index) => {
        if (item === TOOLBAR_SEPARATOR) {
          // A line stands between two tools: not first, last or after another.
          const before = shown.slice(0, index).findLast((other) => other !== TOOLBAR_SEPARATOR);
          const after = shown[index + 1];

          return before !== undefined && after !== undefined && after !== TOOLBAR_SEPARATOR ? (
            <ToolbarSeparator key={`separator-${index}`} />
          ) : null;
        }

        if (baseToolNames.includes(item)) {
          return <BaseTool key={item} editor={editor} name={item as BaseToolName} link={link} />;
        }

        const Tools = partOf(features, item)?.Tools;

        return Tools ? <Tools key={item} editor={editor} props={props} /> : null;
      })}
      <HistoryTools editor={editor} />
    </ToolbarRoot>
  );
}

function partOf(features: readonly TextFeature[], name: string) {
  const feature = features.find((one) => one.name === name);

  return feature && editorPart(feature);
}
