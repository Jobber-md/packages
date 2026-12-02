# `@jobber-space/editor`

A rich text editor on [Tiptap](https://tiptap.dev) 3, built from `@jobber-space/components`; its reader, which renders
a stored text as plain React; and its schema. A text is stored as Tiptap JSON (`{ type: 'doc', … }`) in the app's
database, so **the stored format never changes**: node and mark names, their attributes and the order of
`richTextExtensions` (marks nest by it) stay as they are, byte for byte. A change to any of them leaves every text saved
before unopenable; a new node or mark is added, never renamed.

## Entries

- **`.`** (client): `TextEditor`, with its toolbar, link popover, table menu and media. Tiptap starts in the browser,
  after mounting (`immediatelyRender: false`). An app loads it in the browser only, and only on the pages that write
  (`next/dynamic` with `ssr: false`, as the playground's demo does): Tiptap's React binding reads `Math.random()` while
  rendering, which a prerender under Cache Components refuses, and readers never download it.
- **`/static`** (server or client, no DOM): `TextView`, `renderRichText`, `articleHeadings`. Tiptap's static renderer
  over the same extensions: no editor shipped to readers.
- **`/schema`** (Node): the Tiptap extensions (`richTextExtensions`, the media nodes, `Highlight`) and
  `checkStoredText`, which tells whether the editor opens a stored text, for a script over an app's database before
  the schema or the features change.
- **`/document`** (no Tiptap, no React): the names a document is made of (`NodeName`, `MarkName`, `MediaNode`,
  `ImageSize`, `HEADING_LEVELS`), its media attributes, and the link and video helpers (`linkHref`, `isSafeLink`,
  `parseVideoLink`, `isVideoLink`, `videoEmbedSrc`). For an API that checks stored texts with its own schema (zod)
  and loads no Tiptap. `/schema` builds its nodes on these names.

Lint keeps React, the components, `lucide-react` and the browser's globals out of `/schema` and `/document`, and Tiptap
out of `/document` (`oxlint.config.ts`).

## Features, not kinds of text

`features: { headings, quotes, tables, media }`, every one on by default: what a text may hold beyond paragraphs, lists,
emphasis, code and links. The features are a schema: an app checks a stored text against the same ones it was written
with (`checkStoredText(value, features)`), and turning one off leaves the texts that use it unopenable. The reader
renders with every feature on, so a text written with fewer reads the same. The kit has no named kinds of text: an app
that has some keeps its own map from a kind to its features.

## Texts

The exception to the components' one-prop-per-text rule (`packages/components/AGENTS.md`, "Texts"): the editor says some
seventy things, so `TextEditor` takes them as one typed `texts` prop (`EditorTexts`), a partial override of
`defaultEditorTexts` (English, in `src/editor/editor-texts.ts`). A text with a number is a function of it, so a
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

The classes the components use are in their files, and `editor.css` (`@source './**/*.js'`) has Tailwind generate them:
an app imports it after the components' theme. The text itself is the components' `prose-article`.
