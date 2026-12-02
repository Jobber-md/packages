import { Extension } from '@tiptap/core';
import { Plugin, PluginKey } from '@tiptap/pm/state';

/*
 * HTML pasted from Word, Google Docs or a web page, made to fit the text
 * before ProseMirror reads it, and what can't come along said to the author
 * rather than dropped silently. HTML dropped from another window goes the same way.
 */

/** What a paste couldn't keep, and where it came from. */
export interface PasteLoss {
  /** Pictures: the text holds only files uploaded here. */
  images: number;
  /** Word's lists, which come as paragraphs with their bullets and numbers in the text. */
  lists: boolean;
  /** From Word, whose own import keeps its lists and pictures. */
  word: boolean;
}

/** Word's HTML: its namespace on `<html>`, or its `Mso…` classes once a browser has trimmed the page. */
const WORD_DOCUMENT =
  /urn:schemas-microsoft-com:office:word|<meta[^>]+content=["']?Word\.Document/i;

function fromWord(html: string, body: HTMLElement): boolean {
  return WORD_DOCUMENT.test(html) || body.querySelector('[class^="Mso"], [class*=" Mso"]') !== null;
}

/** A Word list's paragraph: `mso-list` in its style (or its bullet's), `MsoListParagraph…` as its class. */
function hasWordLists(body: HTMLElement): boolean {
  return body.querySelector('[style*="mso-list"], [class^="MsoListParagraph"]') !== null;
}

/** Elements that only wrap text: emptied by taking a picture out, they go with it. */
const WRAPPERS = new Set(['A', 'B', 'DIV', 'EM', 'FONT', 'I', 'P', 'S', 'SPAN', 'STRONG', 'U']);

/** Elements whose text the reader doesn't see: Word and Excel put styles in the body. */
const HIDDEN = new Set(['SCRIPT', 'STYLE', 'TEMPLATE', 'TITLE']);

function readHtml(html: string): Document {
  // An inert document: nothing in it loads or runs.
  return new DOMParser().parseFromString(html, 'text/html');
}

function visibleText(root: Element): string {
  const walker = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let text = '';

  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    if (!HIDDEN.has(node.parentElement?.tagName ?? '')) {
      text += node.data;
    }
  }

  return text;
}

/** Whether pasted HTML has words in it, not only pictures. */
export function htmlHasText(html: string): boolean {
  return html !== '' && visibleText(readHtml(html).body).trim() !== '';
}

const levelOf = (heading: Element) => Number(heading.tagName[1]);

/**
 * The text's headings are levels 2 and 3 (a page's title is its h1): a pasted
 * text whose top heading is level 1 moves down so it starts at 2, and anything
 * deeper than 3 becomes 3. A fragment of h2 and h3 stays as it is. Without this
 * ProseMirror reads h1 and h4–h6 as paragraphs.
 */
function fitHeadings(body: HTMLElement): boolean {
  const headings = [...body.querySelectorAll('h1, h2, h3, h4, h5, h6')];

  if (headings.length === 0) {
    return false;
  }

  const shift = Math.max(0, 2 - Math.min(...headings.map(levelOf)));
  let changed = false;

  for (const heading of headings) {
    const level = Math.min(3, levelOf(heading) + shift);

    if (level === levelOf(heading)) {
      continue;
    }

    const renamed = body.ownerDocument.createElement(`h${level}`);

    for (const { name, value } of heading.attributes) {
      renamed.setAttribute(name, value);
    }

    renamed.append(...heading.childNodes);
    heading.replaceWith(renamed);
    changed = true;
  }

  return changed;
}

/**
 * Google Docs underlines a link's text itself. The link is shown as one anyway,
 * and the underline would stay after the link is taken off, with no button for it.
 */
function plainLinks(body: HTMLElement): boolean {
  const underlined = body.querySelectorAll<HTMLElement>('a[href] [style*="underline"]');

  for (const element of underlined) {
    element.style.removeProperty('text-decoration');
    element.style.removeProperty('text-decoration-line');
  }

  return underlined.length > 0;
}

const isEmpty = (element: Element) =>
  element.textContent.trim() === '' && !element.querySelector('br, hr, img, table');

/**
 * Takes out the pictures the text can't keep (a Docs or web image by its
 * link, a Word one by a path on the author's computer), with the paragraph or
 * wrapper they leave empty. Our own media nodes copied from a text aren't
 * `img`, so they stay.
 */
function dropImages(body: HTMLElement): number {
  const images = [...body.querySelectorAll('img')];

  for (const image of images) {
    let parent = image.parentElement;
    image.remove();

    while (parent && parent !== body && WRAPPERS.has(parent.tagName) && isEmpty(parent)) {
      const next = parent.parentElement;
      parent.remove();
      parent = next;
    }
  }

  return images.length;
}

/** The HTML as the text can hold it, and what it lost. Unchanged HTML is given back as it came. */
export function fitPastedHtml(html: string): { html: string; loss: PasteLoss } {
  const { body } = readHtml(html);
  // Before the pictures go: a Word list or class may sit only in what they leave empty.
  const word = fromWord(html, body);
  const lists = word && hasWordLists(body);
  const headings = fitHeadings(body);
  const links = plainLinks(body);
  const images = dropImages(body);

  return {
    html: headings || links || images > 0 ? body.innerHTML : html,
    loss: { images, lists, word },
  };
}

/** Whether a paste lost anything worth telling the author. */
export const lostSomething = (loss: PasteLoss) => loss.images > 0 || loss.lists;

export interface PastedContentOptions {
  /** Called after a paste or drop of HTML that lost something (`lostSomething`). */
  onLoss: (loss: PasteLoss) => void;
}

export const PastedContent = Extension.create<PastedContentOptions>({
  name: 'pastedContent',
  // Its handlers run after every other's: a paste one of them takes (files that
  // upload, cells pasted into a table) isn't reported as lost.
  priority: 50,

  addOptions() {
    return { onLoss: () => {} };
  },

  addProseMirrorPlugins() {
    const { onLoss } = this.options;
    // What this paste's HTML lost, between reading it and inserting it.
    let loss: PasteLoss | null = null;

    const forget = () => {
      loss = null;
      return false;
    };

    const report = () => {
      if (loss && lostSomething(loss)) {
        onLoss(loss);
      }

      return forget();
    };

    return [
      new Plugin({
        key: new PluginKey('pastedContent'),
        props: {
          // Before ProseMirror reads the clipboard: a paste of plain text has no HTML to fit.
          handleDOMEvents: { paste: forget, drop: forget },
          transformPastedHTML: (html) => {
            const fitted = fitPastedHtml(html);
            loss = fitted.loss;
            return fitted.html;
          },
          handlePaste: report,
          handleDrop: report,
        },
      }),
    ];
  },
});
