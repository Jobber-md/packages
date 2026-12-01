import { UploadIcon } from 'lucide-react';

import {
  FileDropzone,
  FileDropzoneAction,
  FileDropzoneHint,
  FileDropzoneIcon,
  FileDropzoneTitle,
} from '@jobber-space/components/file-dropzone';
import { toast } from '@jobber-space/components/toast';

import { attributes, boolean, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  multiple: boolean(),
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

export const fileDropzoneStory = defineStory({
  slug: 'file-dropzone',
  name: 'FileDropzone',
  category: 'inputs',
  about: 'A zone to drop files on or click to choose them; it hands them over, no upload',
  module: '@jobber-space/components/file-dropzone',
  imports:
    'FileDropzone, FileDropzoneAction, FileDropzoneHint, FileDropzoneIcon, FileDropzoneTitle',
  controls,
  matrix: ['invalid', 'disabled'],
  render: ({ multiple, invalid, disabled, hint }) => (
    <FileDropzone
      accept={multiple ? undefined : 'application/pdf'}
      multiple={multiple}
      invalid={invalid}
      disabled={disabled}
      onFiles={(files) => toast({ type: 'info', title: describeFiles(files) })}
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
    `<FileDropzone${values.multiple ? '' : ' accept="application/pdf"'}${attributes(controls, values, ['multiple', 'invalid', 'disabled'])} onFiles={add}>\n  <FileDropzoneIcon>\n    <UploadIcon />\n  </FileDropzoneIcon>\n  <FileDropzoneTitle>\n    Drop ${values.multiple ? 'files' : 'a file'} here or <FileDropzoneAction>choose</FileDropzoneAction>\n  </FileDropzoneTitle>${values.hint ? `\n  <FileDropzoneHint>${values.hint}</FileDropzoneHint>` : ''}\n</FileDropzone>`,
});
