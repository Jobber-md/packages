/*
 * Word's lists as real ones. Its desktop app puts no `<ul>` on the clipboard: each item is
 * a paragraph with `mso-list: l0 level2 lfo1` in its style and its bullet or number as text,
 * in a span marked `mso-list: Ignore`. (Word on the web gives real lists.)
 */

interface Item {
  paragraph: HTMLElement;
  /** Which of the document's lists: `l0`. */
  list: string;
  /** From 1. */
  level: number;
  /** The bullet or number in the text: `·`, `2.`, `b)`. */
  marker: string;
}

/** A browser that cleaned the paste kept the class and dropped the style: the marker is told by the gap after it. */
const TYPED_MARKER = /^\s*([·•▪§o–-]|\(?(?:\d{1,3}|[a-z]{1,4})[.)])[\s\u00A0]{2,}/iu;

const NUMBER = /^\(?(?:\d+|\p{L}{1,4})[.)]/u;

function itemOf(element: Element): Item | null {
  if (element.tagName !== 'P') {
    return null;
  }

  const paragraph = element as HTMLElement;
  // The attribute, not `style`: a browser drops the properties it doesn't know.
  const place = /mso-list:\s*(l\d+)\s+level(\d+)/i.exec(paragraph.getAttribute('style') ?? '');

  if (place) {
    const mark = paragraph.querySelector(
      '[style*="mso-list:Ignore" i], [style*="mso-list: Ignore" i]',
    );

    return {
      paragraph,
      list: place[1] ?? '',
      level: Number(place[2]),
      marker: (mark?.textContent ?? '').trim(),
    };
  }

  const typed = paragraph.className.startsWith('MsoListParagraph')
    ? TYPED_MARKER.exec(paragraph.textContent)
    : null;

  return typed ? { paragraph, list: '', level: 1, marker: typed[1] ?? '' } : null;
}

/** Takes the bullet or number out of the item's text: the list draws its own. */
function dropMarker({ paragraph }: Item): void {
  const mark = paragraph.querySelector(
    '[style*="mso-list:Ignore" i], [style*="mso-list: Ignore" i]',
  );

  if (mark) {
    mark.remove();
    return;
  }

  let left = TYPED_MARKER.exec(paragraph.textContent)?.[0].length ?? 0;
  const texts = paragraph.ownerDocument.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);

  for (
    let text = texts.nextNode() as Text | null;
    text && left > 0;
    text = texts.nextNode() as Text | null
  ) {
    const taken = Math.min(left, text.data.length);
    text.deleteData(0, taken);
    left -= taken;
  }
}

function listFor({ marker }: Item, document: Document): HTMLElement {
  if (!NUMBER.test(marker)) {
    return document.createElement('ul');
  }

  const list = document.createElement('ol');
  const start = Number.parseInt(marker.replace('(', ''), 10);

  // A list going on after a paragraph between its items.
  if (start > 1) {
    list.setAttribute('start', String(start));
  }

  return list;
}

/** One run of items, next to each other, as nested lists in place of the first. */
function nest(items: readonly Item[]): void {
  /** The lists open at this item, the outermost first. */
  const open: { list: HTMLElement; id: string; level: number }[] = [];

  for (const item of items) {
    const { paragraph, level } = item;
    const { ownerDocument: document } = paragraph;

    while (open.length > 1 && (open.at(-1)?.level ?? 0) > level) {
      open.pop();
    }

    let last = open.at(-1);

    // Another of the document's lists right after this one.
    if (last && last.level >= level && last.id !== item.list) {
      open.pop();
      last = open.at(-1);
    }

    if (!last || last.level < level) {
      const list = listFor(item, document);

      if (last) {
        last.list.lastElementChild?.append(list);
      } else {
        paragraph.before(list);
      }

      open.push({ list, id: item.list, level });
    }

    dropMarker(item);

    const row = document.createElement('li');
    open.at(-1)?.list.append(row);
    row.append(paragraph);
  }
}

/** Makes Word's list paragraphs real lists; true when there were any. */
export function wordLists(body: HTMLElement): boolean {
  const runs: Item[][] = [];

  for (const element of body.querySelectorAll('p')) {
    const item = itemOf(element);

    if (!item) {
      continue;
    }

    const run = runs.at(-1);

    if (run && run.at(-1)?.paragraph === element.previousElementSibling) {
      run.push(item);
    } else {
      runs.push([item]);
    }
  }

  // After all are read: moving the paragraphs changes who is next to whom.
  for (const run of runs) {
    nest(run);
  }

  return runs.length > 0;
}
