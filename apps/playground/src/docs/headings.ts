import type { ReactNode } from 'react';

/** A heading of a component's document, for its contents: `## Usage` is `{ id: 'usage', level: 2 }`. */
export interface DocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

/**
 * A heading's id from its text: `In a form` is `in-a-form`. The headings the document draws
 * (`mdx-components.tsx`) and the contents read from its source (`headingsOf`) both take their ids
 * from here, so a link of the contents always finds its heading.
 */
export function headingId(text: string): string {
  return text
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, '-')
    .replaceAll(/^-|-$/g, '');
}

/** A heading's text as React gives it to the element: a string, or the strings in an array. */
export function textOf(children: ReactNode): string {
  if (typeof children === 'string' || typeof children === 'number') {
    return String(children);
  }

  return Array.isArray(children) ? children.map((child: ReactNode) => textOf(child)).join('') : '';
}

/**
 * The `##` and `###` headings of a document's source, outside its code fences. A heading is
 * plain text, so its line is what the document shows; two headings of one text would share an
 * id, and the contents could only point at the first, so they fail the page.
 */
export function headingsOf(source: string): DocHeading[] {
  const headings: DocHeading[] = [];
  let fenced = false;

  for (const line of source.split('\n')) {
    if (line.startsWith('```')) {
      fenced = !fenced;
    }

    const match = fenced ? null : /^(#{2,3}) (.+)$/.exec(line);

    if (match?.[1] && match[2]) {
      const text = match[2].trim();
      const id = headingId(text);

      if (headings.some((heading) => heading.id === id)) {
        throw new Error(`Two headings make the id "${id}": give one another text.`);
      }

      headings.push({ id, text, level: match[1].length === 2 ? 2 : 3 });
    }
  }

  return headings;
}
