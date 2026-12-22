# `@jobber-space/editor`

A rich text editor on [Tiptap](https://tiptap.dev) 3, built from `@jobber-space/components`; its reader, which renders
a stored text as plain React; and its schema. A text is stored as Tiptap JSON (`{ type: 'doc', … }`) in the app's
database, so **the stored format never changes**: node and mark names, their attributes and the order of
`richTextExtensions` (marks nest by it) stay as they are, byte for byte. A change to any of them leaves every text saved
before unopenable; a new node or mark is added, never renamed.

## Entries

- **`.`** (client): `TextEditor` and `createTextEditor`, with the toolbar, link popover, table menu and media. Tiptap starts in the browser,
  after mounting (`immediatelyRender: false`). An app loads it in the browser only, and only on the pages that write
  (`next/dynamic` with `ssr: false`, as the playground's demo does): Tiptap's React binding reads `Math.random()` while
  rendering, which a prerender under Cache Components refuses, and readers never download it.
- **`/static`** (server or client, no DOM): `TextView`, `createTextView`, `renderRichText`, `articleHeadings`. Tiptap's static renderer
  over the same extensions: no editor shipped to readers.
- **`/schema`** (Node): `createTextSchema`, the Tiptap extensions (`richTextExtensions`, the media nodes, `Highlight`) and
  `checkStoredText`, which tells whether the editor opens a stored text, for a script over an app's database before
  the schema or the features change.
- **`/document`** (no Tiptap, no React): the names a document is made of (`NodeName`, `MarkName`, `MediaNode`,
  `ImageSize`, `HEADING_LEVELS`), its media attributes, and the link and video helpers (`linkHref`, `isSafeLink`,
  `parseVideoLink`, `isVideoLink`, `videoEmbedSrc`). For an API that checks stored texts with its own schema (zod)
  and loads no Tiptap. `/schema` builds its nodes on these names.

Lint keeps React, the components, `lucide-react` and the browser's globals out of `/schema` and `/document`, and Tiptap
out of `/document` (`oxlint.config.ts`).

## Features

A feature is what a text may hold beyond paragraphs, lists, emphasis, code and links. It has up to three parts, in three
entries, because each runs somewhere else:

| Part                     | Entry     | Made by               | Never loads                    |
| ------------------------ | --------- | --------------------- | ------------------------------ |
| Its nodes and marks      | `/schema` | `defineFeature`       | React, the DOM                 |
| Its tool, keys and paste | `.`       | `defineEditorFeature` | nothing more: it is the editor |
| Its look in the reader   | `/static` | `defineViewFeature`   | the editor                     |

The kit's own are `headings()`, `quotes()`, `tables()` and `media()`, under the same names in each entry.

- **`createTextSchema` is the one list.** `createTextEditor` and `createTextView` take it as `schema` and refuse features
  that aren't exactly its. Its `check` is the check of stored texts.
- **The schema's order is fixed** (`order` in `schema/extensions.ts`), whatever order features are given in: marks nest by
  it. An app's own come after every one of the kit's, by name; their nodes and marks have priority 100 at most, or they
  would come before. `test/features.test.mjs` holds the names in their order: never change them.
- **A file each.** A feature's imports are only in its own files (`schema/built-in/<name>.ts`, `features/<name>.tsx`,
  `static/<name>-view.tsx`): Tiptap's packages have side effects, so a feature that shares a file with another brings it
  into every page. After a change here, measure an editor of none, of one and of all.
- **Presets.** `TextEditor`, `TextView` and `checkStoredText` are made of the same parts, with a switch for each of the
  kit's features. Their props and documents don't change. There are no named kinds of text in the kit: an app makes its
  own with `createTextSchema`.
- **An error names the feature:** a repeated one, one from the wrong entry, a node or a text another has, a tool that
  isn't there. An editor made in a render is reported in the console in development.

## Texts

The exception to the components' one-prop-per-text rule (`packages/components/AGENTS.md`, "Texts"): the editor says some
seventy things, so `TextEditor` takes them as one typed `texts` prop (`EditorTexts`), a partial override of
`defaultEditorTexts` (English). Every editor's texts are in `src/editor/editor-texts.ts`, a feature's in
`src/features/<name>-texts.ts`, and an editor's `texts` has the names of its features' alone. A text with a number is a function of it, so a
language's plural forms are the app's; a number shown on its own (a file's size, an upload's percentage) is formatted
with `Intl.NumberFormat` in the `locale` prop, the page's `lang` without one. The parts read the texts from a context
`TextEditor` provides from its props alone, never from the app. `TextView` has one text, so it takes it as a prop of its
own (`unavailableText`).

`pasteFromWord` is `null` by default: an app with its own way to bring a Word document in (an import) gives the hint
there, and a paste from Word that lost lists or pictures then says so.

## Media

`media` (`TextEditorMedia`) is the app's: `accept` (the types and largest size of an image and of a video; a kind left
out has no tool), `upload` (stores a file, gives back its id) and `resolve` (a link for a stored file's id). A node keeps
the file's id, never a link; the reader takes the links in `TextView`'s `media`, by id. The caption and alternative text
limits are props (`captionMaxLength`, `altMaxLength`).

## Text and markers

`TextView`'s `renderText(text)` renders each run of text: an app that has markers of its own in the words (a gap to
fill) turns them into elements there. The kit knows no marker.

## Styles

The markup carries no look (`packages/components/AGENTS.md`, "The look leaves the parts"): `src/editor.css` is an optional
theme, nested rules in `@layer components` as the components' own, which an app imports after theirs, and
`src/required.css` is what the editor needs to work without it: no token, no colour, no weight. `apps/own-look` draws the
editor on `required.css` alone.

- **Its own elements are found by their `data-slot`** (`text-editor-…`, `text-view`); a kit component it draws with a look
  of its own, whose slot is the kit's, by `data-editor-part` (`tool`, `link-bubble`, `media-text` …). No `className` in the
  files, no `cn` or `tv`.
- **A button the editor draws is a `<button>` under a slot of its own** (`text-editor-link-apply`), never a kit `Button`
  with a fixed variant: an app's variants replace the theme's. A media tool says what it does by `data-action`.
- **An icon is an `EditorIcon`,** an empty element told by `data-icon`, whose drawing is in `editor.css`: a new name gets
  its rule there. An app's own feature passes any icon of its own to `EditorTool`.
- **What it shares with the components is in `src/editor.look.css`,** never edited by hand: a button's look, the icons'
  mask, and the text itself, the components' `prose-article`. They are written in the components' `styles/looks/`, whose
  lists name these slots, and laid out by `pnpm --filter @jobber-space/components looks`: a slot renamed here is renamed there.
- Plain CSS on the components' tokens, never `@apply` (`test/plain-css.test.mjs`).
