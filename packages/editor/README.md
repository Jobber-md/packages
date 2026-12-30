# @jobber-space/editor

A rich text editor for React on [Tiptap](https://tiptap.dev), built from
[`@jobber-space/components`](https://www.npmjs.com/package/@jobber-space/components); a reader that renders what it
writes on the server; and its schema, for checking stored texts. Part of
[Jobber Space packages](https://github.com/Jobber-md/packages), by Jobber Space SRL.

```sh
pnpm add @jobber-space/editor @jobber-space/components
```

```css
@import '@jobber-space/components/required.css';
@import '@jobber-space/editor/required.css';
@import './look.css'; /* the app's own */
```

`required.css` is what the editor needs to work, and no look: the app writes that by the slots (`text-editor`,
`text-editor-content`, `text-view` …), for the editor and for the text in its reader. A tool's icon is an empty element
told by `data-icon` (`bold`, `link`, `remove` …), a tool over an image by `data-action`. The playground's
[`editor.css`](https://github.com/Jobber-md/packages/blob/main/apps/playground/src/look/editor.css) is such a look whole.

The kit had one up to 0.0.28, `editor.css`. An app that wants to keep it copies `editor.css` and `editor.look.css` from
`node_modules/@jobber-space/editor/src` before the update.

`TextEditor` runs in the browser only: load it where it is shown, without a server render.

```tsx
'use client';

import dynamic from 'next/dynamic';

const TextEditor = dynamic(() => import('@jobber-space/editor').then((mod) => mod.TextEditor), {
  ssr: false,
});

<TextEditor
  defaultValue={stored}
  onChange={setDoc}
  features={{ tables: false }}
  texts={{ toolbar: 'Mise en forme' }}
/>;
```

```tsx
import { TextView } from '@jobber-space/editor/static';

<TextView doc={stored} media={{ [fileId]: url }} />;
```

## An editor of your own

`TextEditor` has every feature. `createTextEditor` takes those you name, and yours:

```ts
// article.ts: no React and no DOM, so a server reads it too
import { createTextSchema, headings, media, quotes, tables } from '@jobber-space/editor/schema';

export const article = createTextSchema({ features: [headings(), quotes(), tables(), media()] });

article.check(stored); // { opens: true, … } or where and why not
```

```tsx
// article-editor.tsx, loaded in the browser only
'use client';

import { createTextEditor, headings, media, quotes, tables } from '@jobber-space/editor';

export const ArticleEditor = createTextEditor({
  schema: article,
  features: [headings(), quotes(), tables(), media()],
});
```

```tsx
// article-view.tsx
import { createTextView, headings, media, quotes, tables } from '@jobber-space/editor/static';

export const ArticleView = createTextView({
  schema: article,
  features: [headings(), quotes(), tables(), media()],
});
```

- **Call them once, outside components.** An editor made in a render starts anew each time.
- **Pass `schema`.** A feature that one of them has and another doesn't is then an error with its name.
- **The order of `features` doesn't matter.** `toolbar` sets the order of the tools.
- **Give `createTextEditor` a file of its own** and load that file: features you don't name aren't in the page.

A feature of yours is its nodes and marks (`defineFeature`, from `/schema`), and apart from them its part in the editor
(`defineEditorFeature`: tools, shortcuts, texts, paste rules, node views) and its look in the reader (`defineViewFeature`,
from `/static`). The playground's `createTextEditor` page has one, a callout. Its nodes' names are yours to keep: a text
that uses a feature its editor doesn't have is refused, never emptied.

Build nodes from the `Node`, `Mark` and `Extension` of `/schema`, so there is one Tiptap in the page.

| Entry                           | What it is                                                                                                            |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `@jobber-space/editor`          | `TextEditor`, `createTextEditor`, `defineEditorFeature`, for the browser                                              |
| `@jobber-space/editor/static`   | `TextView`, `createTextView`, `defineViewFeature`, `renderRichText`, `articleHeadings`: the reader, no editor shipped |
| `@jobber-space/editor/schema`   | `createTextSchema`, `defineFeature`, the Tiptap extensions and `checkStoredText`, for Node                            |
| `@jobber-space/editor/document` | Node and mark names, media attributes, `linkHref`, `parseVideoLink`: no Tiptap, no React                              |

Texts are stored as Tiptap JSON, and the format never changes. What the editor says is English, and `texts` overrides
any of it. MIT.
