const levelOf = (heading: Element) => Number(heading.tagName[1]);

/**
 * The text's headings are levels 2 and 3 (a page's title is its h1): a pasted
 * text whose top heading is level 1 moves down so it starts at 2, and anything
 * deeper than 3 becomes 3. A fragment of h2 and h3 stays as it is. Without this
 * ProseMirror reads h1 and h4–h6 as paragraphs.
 */
export function fitHeadings(body: HTMLElement): boolean {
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
