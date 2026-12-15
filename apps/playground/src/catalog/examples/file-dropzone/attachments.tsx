'use client';

import { FileTextIcon, UploadIcon, XIcon } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@jobber-space/components/button';
import {
  FileDropzone,
  FileDropzoneAction,
  FileDropzoneHint,
  FileDropzoneIcon,
  FileDropzoneTitle,
} from '@jobber-space/components/file-dropzone';
import type { FileRejection } from '@jobber-space/components/file-dropzone';
import { toast } from '@jobber-space/components/toast';

const reasons: Record<string, string> = {
  'file-type': 'not a PDF or an image',
  'file-too-large': 'over 10 MB',
};

/** "photo.heic (not a PDF or an image)": each file refused, with why. */
function describeRejected(rejected: FileRejection[]) {
  return rejected
    .map(({ file, reasons: why }) => `${file.name} (${why.map((r) => reasons[r] ?? r).join(', ')})`)
    .join('; ');
}

export default function Attachments() {
  const [files, setFiles] = useState<File[]>([]);

  return (
    <div className="flex w-80 flex-col gap-3">
      <FileDropzone
        accept="application/pdf,image/*"
        multiple
        maxSize={10 * 1024 * 1024}
        onFiles={(taken, { rejected }) => {
          // The zone keeps nothing: each choice is added to the list here.
          setFiles((current) => [...current, ...taken]);

          if (rejected.length > 0) {
            toast.error('Some files were not added', { description: describeRejected(rejected) });
          }
        }}
      >
        <FileDropzoneIcon>
          <UploadIcon />
        </FileDropzoneIcon>
        <FileDropzoneTitle>
          Drop files here or <FileDropzoneAction>choose</FileDropzoneAction>
        </FileDropzoneTitle>
        <FileDropzoneHint>PDF or image · up to 10 MB each</FileDropzoneHint>
      </FileDropzone>
      {files.length > 0 && (
        <ul className="flex flex-col gap-1">
          {files.map((file, index) => (
            <li
              // A name can repeat, as the same file can be dropped twice.
              key={`${file.name}-${index}`}
              className="flex items-center gap-2 text-sm text-neutral"
            >
              <FileTextIcon aria-hidden className="size-icon-md shrink-0 text-neutral-muted" />
              <span className="min-w-0 flex-1 truncate">{file.name}</span>
              <Button
                variant="ghost"
                tone="neutral"
                size="sm"
                aria-label={`Remove ${file.name}`}
                onClick={() => setFiles((current) => current.filter((_, at) => at !== index))}
              >
                <XIcon aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
