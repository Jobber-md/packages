import { UploadIcon } from 'lucide-react';

import {
  FileDropzone,
  FileDropzoneAction,
  FileDropzoneHint,
  FileDropzoneIcon,
  FileDropzoneTitle,
} from '@jobber-space/components/file-dropzone';
import type { FileRejection } from '@jobber-space/components/file-dropzone';
import { toast } from '@jobber-space/components/toast';

import { attributes, boolean, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  multiple: boolean(),
  limits: boolean(),
  invalid: boolean(),
  disabled: boolean(),
  hint: text('PDF · up to 10 MB'),
};

/** "2 files: script.pdf (120 KB), …": what the zone was given; it keeps nothing itself. */
function describeFiles(files: File[]) {
  const names = files.map(
    (file) => `${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`,
  );

  return `${files.length} ${files.length === 1 ? 'file' : 'files'}: ${names.join(', ')}`;
}

const reasons: Record<string, string> = {
  'file-type': 'not a PDF',
  'file-too-large': 'over 1 MB',
  'file-too-small': 'empty',
  'too-many-files': 'more than 2',
};

/** "Not taken: photo.png (not a PDF)": the files refused, each with why. */
function describeRejected(rejected: FileRejection[]) {
  const lines = rejected.map(
    ({ file, reasons: why }) =>
      `${file.name} (${why.map((reason) => reasons[reason] ?? reason).join(', ')})`,
  );

  return `Not taken: ${lines.join('; ')}`;
}

/** What the zone handed over: the files taken, then those refused. */
function report(files: File[], rejected: FileRejection[]) {
  if (files.length > 0) {
    toast({ type: 'info', title: describeFiles(files) });
  }

  if (rejected.length > 0) {
    toast({ type: 'error', title: describeRejected(rejected) });
  }
}

export const fileDropzoneStory = defineStory({
  slug: 'file-dropzone',
  name: 'FileDropzone',
  category: 'inputs',
  about: 'A zone to drop files on or click to choose them; it hands them over, no upload',
  module: '@jobber-space/components/file-dropzone',
  imports:
    'FileDropzone, FileDropzoneAction, FileDropzoneHint, FileDropzoneIcon, FileDropzoneTitle',
  controls,
  render: ({ multiple, limits, invalid, disabled, hint }) => (
    <FileDropzone
      accept={multiple ? undefined : 'application/pdf'}
      multiple={multiple}
      invalid={invalid}
      disabled={disabled}
      {...(limits && { maxSize: 1024 * 1024, maxFiles: 2 })}
      onFiles={(files, { rejected }) => report(files, rejected)}
      className="w-80"
    >
      <FileDropzoneIcon>
        <UploadIcon />
      </FileDropzoneIcon>
      <FileDropzoneTitle>
        Drop {multiple ? 'files' : 'a file'} here or <FileDropzoneAction>choose</FileDropzoneAction>
      </FileDropzoneTitle>
      {hint && <FileDropzoneHint>{hint}</FileDropzoneHint>}
    </FileDropzone>
  ),
  code: (values) =>
    `<FileDropzone${values.multiple ? '' : ' accept="application/pdf"'}${attributes(controls, values, ['multiple', 'invalid', 'disabled'])}${values.limits ? ' maxSize={1024 * 1024} maxFiles={2}' : ''} onFiles={(files, { rejected }) => report(files, rejected)}>\n  <FileDropzoneIcon>\n    <UploadIcon />\n  </FileDropzoneIcon>\n  <FileDropzoneTitle>\n    Drop ${values.multiple ? 'files' : 'a file'} here or <FileDropzoneAction>choose</FileDropzoneAction>\n  </FileDropzoneTitle>${values.hint ? `\n  <FileDropzoneHint>${values.hint}</FileDropzoneHint>` : ''}\n</FileDropzone>`,
});
