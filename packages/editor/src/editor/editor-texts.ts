/*
 * What the editor says, in English. There are some seventy texts, so they come as one typed
 * object rather than a prop each: `TextEditor`'s `texts` overrides any of them. A text with
 * a number is a function of it, so a language's plural forms are the app's; the number comes
 * formatted in the editor's `locale` where it is shown on its own (a size, a percentage).
 */

export interface EditorTexts {
  /** The toolbar's name. */
  toolbar: string;
  heading2: string;
  heading3: string;
  bold: string;
  italic: string;
  highlight: string;
  /** The link button's name, and the bubble over a link. */
  link: string;
  bulletList: string;
  orderedList: string;
  quote: string;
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

const plural = (count: number, one: string, other: string) => (count === 1 ? one : other);

export const defaultEditorTexts: EditorTexts = {
  toolbar: 'Formatting',
  heading2: 'Heading',
  heading3: 'Subheading',
  bold: 'Bold',
  italic: 'Italic',
  highlight: 'Highlight',
  link: 'Link',
  bulletList: 'Bulleted list',
  orderedList: 'Numbered list',
  quote: 'Quote',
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

  table: 'Table',
  tableInsert: 'Insert a 3 × 3 table',
  tableLeave: 'Exit the table',
  tableRowBefore: 'Add a row above',
  tableRowAfter: 'Add a row below',
  tableColumnBefore: 'Add a column on the left',
  tableColumnAfter: 'Add a column on the right',
  tableHeaderRow: 'First row as headers',
  tableMerge: 'Merge cells',
  tableSplit: 'Split cell',
  tableDeleteRow: 'Delete row',
  tableDeleteColumn: 'Delete column',
  tableDeleteTable: 'Delete table',

  pasteImagesLost: (count) =>
    plural(count, "An image wasn't pasted", `${count} images weren't pasted`),
  pasteImagesLostUpload:
    "Images in copied text don't come along. Copy each one on its own and paste it here, or add it with the “Insert image” button.",
  pasteImagesLostNone: "Images can't be added to this text.",
  pasteWordLists: 'Lists from Word came in as plain paragraphs',
  pasteFromWord: null,

  insertImage: 'Insert image',
  insertVideo: 'Upload video',
  insertEmbed: 'Embed YouTube or Vimeo video',
  image: 'Image',
  video: 'Video',
  embed: 'Embedded video',
  uploading: 'Uploading',
  uploadingFiles: (count) => plural(count, 'Uploading 1 file…', `Uploading ${count} files…`),
  uploadedFiles: (count) => plural(count, '1 file uploaded', `${count} files uploaded`),
  cancelUpload: 'Cancel upload',
  replace: 'Replace',
  remove: 'Remove',
  imageSmall: 'Small',
  imageMedium: 'Medium',
  imageFull: 'Full width',
  alt: 'Describe the image for screen readers',
  caption: 'Caption (optional)',
  missing: 'The file is unavailable',
  notUploaded: 'The upload didn’t finish: remove it or replace the file',
  wrongType: (name) => `“${name}” isn't an image or a video that can be added here.`,
  fileTooBig: (max) => `The file is too big: up to ${max}.`,

  embedTitle: 'Embed a video',
  embedDescription: 'Paste a YouTube or Vimeo link. The video plays in a privacy-friendly player.',
  embedUrl: 'Video link',
  embedInvalid: 'This isn’t a YouTube or Vimeo video link.',
  embedInsert: 'Insert',
};
