export const blockMedia = {
  group: 'block',
  atom: true,
  draggable: true,
  selectable: true,
} as const;

/** What every file node has: the file, and the upload under way (never saved as such). */
export const fileAttributes = {
  fileId: { default: null },
  uploadId: { default: null, rendered: false },
  caption: { default: '' },
};
