import { NodeName } from '../document/index.js';
import { sound } from '../schema/index.js';
import type { JSONContent } from '../schema/index.js';

/*
 * A text's headings (h2, h3) with the ids the reader gives them, so a page
 * can link to its sections ("Contents"). The id comes from the heading's text,
 * in any script ("Идентификация" → `h-идентификация`); a repeated one gets
 * `-2`, `-3`, in the order they stand, the same here and in the render.
 */

export interface ArticleHeading {
  id: string;
  /** h2 or h3; another level, as the render does, counts as h2. */
  level: 2 | 3;
  text: string;
}

/** Makes ids for the headings of one text, in their order. */
export function headingIds(): (text: string) => string {
  const used = new Set<string>();

  return (text) => {
    const slug =
      text
        .normalize('NFKC')
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60) || 'section';
    let id = `h-${slug}`;

    // "Step 2" after two "Step" headings: the next free number.
    for (let count = 2; used.has(id); count++) {
      id = `h-${slug}-${count}`;
    }

    used.add(id);

    return id;
  };
}

/** The text's h2 and h3 with their ids; empty headings are left out (the reader has nothing to click). */
export function articleHeadings(doc: unknown): ArticleHeading[] {
  const root = sound(doc);
  const idOf = headingIds();
  const headings: ArticleHeading[] = [];

  const walk = (node: JSONContent) => {
    if (node.type === NodeName.Heading) {
      const text = textOf(node);
      const id = idOf(text);

      if (text.trim()) {
        headings.push({ id, level: node.attrs?.['level'] === 3 ? 3 : 2, text: text.trim() });
      }

      return;
    }

    node.content?.forEach(walk);
  };

  if (root) {
    walk(root);
  }

  return headings;
}

function textOf(node: JSONContent): string {
  return node.type === NodeName.Text
    ? (node.text ?? '')
    : (node.content ?? []).map(textOf).join('');
}
