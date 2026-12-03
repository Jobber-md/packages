/*
 * What the editor says, in English. There are some seventy texts, so they come as one typed
 * object rather than a prop each: `texts` overrides any of them. A feature's are its own, so
 * an editor without it has neither them nor their names in the type. A text with a number is
 * a function of it, so a language's plural forms are the app's; the number comes formatted in
 * the editor's `locale` where it is shown on its own (a size, a percentage).
 */

/** What every editor says. */
export interface BaseEditorTexts {
  /** The toolbar's name. */
  toolbar: string;
  bold: string;
  italic: string;
  highlight: string;
  /** The link button's name, and the bubble over a link. */
  link: string;
  bulletList: string;
  orderedList: string;
  undo: string;
  redo: string;
  cancel: string;
  /** In place of the editor, for a stored text it can't open. */
  unreadable: string;

  /** The link's form. */
  linkAdd: string;
  linkEdit: string;
  linkAddress: string;
  linkText: string;
  linkApply: string;
  linkRemove: string;
  linkInvalid: string;

  /** A toast after a paste that left pictures out. */
  pasteImagesLost: (count: number) => string;
  /** Its description, where the text takes images. */
  pasteImagesLostUpload: string;
  /** Its description, where it doesn't. */
  pasteImagesLostNone: string;
  /** A toast after a paste from Word whose lists came in as paragraphs. */
  pasteWordLists: string;
  /**
   * The description of a toast after a paste from Word that lost lists or pictures: how to
   * bring a Word document in another way (an import of the app's). Without it (`null`), a
   * paste from Word is told like any other.
   */
  pasteFromWord: string | null;
}

/** What the headings say. */
export interface HeadingsTexts {
  heading2: string;
  heading3: string;
}

/** What the quotes say. */
export interface QuotesTexts {
  quote: string;
}

/** What the tables say: the table menu. */
export interface TablesTexts {
  /** The table menu. */
  table: string;
  tableInsert: string;
  tableLeave: string;
  tableRowBefore: string;
  tableRowAfter: string;
  tableColumnBefore: string;
  tableColumnAfter: string;
  tableHeaderRow: string;
  tableMerge: string;
  tableSplit: string;
  tableDeleteRow: string;
  tableDeleteColumn: string;
  tableDeleteTable: string;
}

/** What images and video say. */
export interface MediaTexts {
  /** The toolbar's media tools. */
  insertImage: string;
  insertVideo: string;
  insertEmbed: string;
  /** A media node's name. */
  image: string;
  video: string;
  embed: string;
  /** An upload's progress bar. */
  uploading: string;
  /** A toast while files go up. */
  uploadingFiles: (count: number) => string;
  /** A toast once they arrived. */
  uploadedFiles: (count: number) => string;
  cancelUpload: string;
  replace: string;
  remove: string;
  imageSmall: string;
  imageMedium: string;
  imageFull: string;
  /** An image's alternative text field. */
  alt: string;
  /** A media node's caption field. */
  caption: string;
  /** A stored file without a link. */
  missing: string;
  /** A node whose upload never finished (saved while uploading). */
  notUploaded: string;
  /** A file that isn't an image or a video the editor takes. */
  wrongType: (name: string) => string;
  /** A file over its kind's size; `max` is formatted in `locale` ("20 MB"). */
  fileTooBig: (max: string) => string;
  /** The YouTube and Vimeo dialog. */
  embedTitle: string;
  embedDescription: string;
  embedUrl: string;
  embedInvalid: string;
  embedInsert: string;
}

/** What an editor with every one of the kit's features says. */
export interface EditorTexts
  extends BaseEditorTexts, HeadingsTexts, QuotesTexts, TablesTexts, MediaTexts {}

export const plural = (count: number, one: string, other: string) => (count === 1 ? one : other);

export const baseEditorTexts: BaseEditorTexts = {
  toolbar: 'Formatting',
  bold: 'Bold',
  italic: 'Italic',
  highlight: 'Highlight',
  link: 'Link',
  bulletList: 'Bulleted list',
  orderedList: 'Numbered list',
  undo: 'Undo',
  redo: 'Redo',
  cancel: 'Cancel',
  unreadable:
    "This text can't be opened in the editor: it contains elements the editor doesn't support. The saved text won't change.",

  linkAdd: 'Insert link',
  linkEdit: 'Edit link',
  linkAddress: 'Address',
  linkText: 'Link text',
  linkApply: 'Apply',
  linkRemove: 'Remove link',
  linkInvalid:
    "That isn't a website or email address. For example: https://example.com, www.example.com or ana@example.com.",

  pasteImagesLost: (count) =>
    plural(count, "An image wasn't pasted", `${count} images weren't pasted`),
  pasteImagesLostUpload:
    "Images in copied text don't come along. Copy each one on its own and paste it here, or add it with the “Insert image” button.",
  pasteImagesLostNone: "Images can't be added to this text.",
  pasteWordLists: 'Lists from Word came in as plain paragraphs',
  pasteFromWord: null,
};
