import { Mark, markInputRule, mergeAttributes } from '@tiptap/core';

import { MarkName } from '../../document/index.js';

/*
 * The highlighter: one colour, no palette, for a phrase that must stand out (one to say
 * word for word). Stored as `{ type: 'highlight' }`, shown as `<mark>` (the components'
 * `prose-article`, `bg-highlight`). A paste keeps Word's highlight (`mso-highlight`) and
 * Google Docs' (`background-color` on a span), whatever their colour; a background that is
 * none or white isn't one.
 */

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    highlight: {
      setHighlight: () => ReturnType;
      toggleHighlight: () => ReturnType;
      unsetHighlight: () => ReturnType;
    };
  }
}

/** A background that isn't a highlight: Docs puts `transparent` on every span. */
const NO_COLOUR =
  /^(?:transparent|none|auto|initial|inherit|unset|white|window|#fff(?:fff)?(?:ff)?|rgba?\(\s*255\s*,\s*255\s*,\s*255\s*(?:,\s*1(?:\.0*)?\s*)?\)|rgba\(.*,\s*0(?:\.0*)?\s*\))$/i;

/** A declaration's value in an element's own style, read from the attribute: `mso-highlight` isn't CSS. */
function declared(element: HTMLElement, property: string): string | undefined {
  for (const declaration of (element.getAttribute('style') ?? '').split(';')) {
    const colon = declaration.indexOf(':');

    if (colon !== -1 && declaration.slice(0, colon).trim().toLowerCase() === property) {
      return declaration
        .slice(colon + 1)
        .replace(/!important/i, '')
        .trim();
    }
  }

  return undefined;
}

const coloured = (value: string | undefined) => value !== undefined && !NO_COLOUR.test(value);

/** `==text==` as it is typed, as Markdown editors take it. */
const typed = /(?:^|\s)(==(?!\s+==)((?:[^=]+))==(?!\s+==))$/;

export const Highlight = Mark.create({
  name: MarkName.Highlight,

  parseHTML() {
    return [
      { tag: 'mark' },
      {
        tag: 'span',
        getAttrs: (element) =>
          coloured(declared(element, 'mso-highlight')) ||
          coloured(declared(element, 'background-color'))
            ? null
            : false,
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ['mark', mergeAttributes(HTMLAttributes), 0];
  },

  addCommands() {
    return {
      setHighlight:
        () =>
        ({ commands }) =>
          commands.setMark(this.name),
      toggleHighlight:
        () =>
        ({ commands }) =>
          commands.toggleMark(this.name),
      unsetHighlight:
        () =>
        ({ commands }) =>
          commands.unsetMark(this.name),
    };
  },

  addKeyboardShortcuts() {
    return {
      'Mod-Shift-h': () => this.editor.commands.toggleHighlight(),
    };
  },

  addInputRules() {
    return [markInputRule({ find: typed, type: this.type })];
  },
});
