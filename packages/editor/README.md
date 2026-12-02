# @jobber-space/editor

A rich text editor for React on [Tiptap](https://tiptap.dev), built from
[`@jobber-space/components`](https://www.npmjs.com/package/@jobber-space/components); a reader that renders what it
writes on the server; and its schema, for checking stored texts. Part of [web-kit](https://github.com/Jobber-md/web-kit),
by Jobber Space SRL.

```sh
pnpm add @jobber-space/editor @jobber-space/components
```

```css
@import 'tailwindcss';
@import '@jobber-space/components/theme.css';
@import '@jobber-space/editor/editor.css';
```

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

| Entry                           | What it is                                                                               |
| ------------------------------- | ---------------------------------------------------------------------------------------- |
| `@jobber-space/editor`          | `TextEditor`, for the browser                                                            |
| `@jobber-space/editor/static`   | `TextView`, `renderRichText`, `articleHeadings`: the reader, no editor shipped           |
| `@jobber-space/editor/schema`   | The Tiptap extensions and `checkStoredText`, for Node                                    |
| `@jobber-space/editor/document` | Node and mark names, media attributes, `linkHref`, `parseVideoLink`: no Tiptap, no React |

Texts are stored as Tiptap JSON, and the format never changes. What the editor says is English, and `texts` overrides
any of it. MIT.
