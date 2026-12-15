'use client';

import { UploadIcon } from 'lucide-react';
import { useId } from 'react';

import { Button } from '@jobber-space/components/button';
import { Field, FieldDescription, FieldErrors, FieldLabel } from '@jobber-space/components/field';
import {
  FileDropzone,
  FileDropzoneAction,
  FileDropzoneHint,
  FileDropzoneIcon,
  FileDropzoneTitle,
} from '@jobber-space/components/file-dropzone';
import { Form } from '@jobber-space/components/form';
import { toast } from '@jobber-space/components/toast';
import { useForm } from '@jobber-space/form/use-form';

interface Values {
  invoice: File | null;
}

/*
 * A Standard Schema written by hand, so the example needs no schema library; an app gives its
 * zod, valibot or arktype schema in its place.
 */
const schema = {
  '~standard': {
    version: 1 as const,
    vendor: 'example',
    types: undefined as { input: Values; output: Values } | undefined,
    validate(value: unknown) {
      const { invoice } = value as Values;

      return invoice === null
        ? { issues: [{ path: ['invoice'], message: 'Add the invoice as a PDF.' }] }
        : { value: value as Values };
    },
  },
};

export default function InAForm() {
  const label = useId();

  const form = useForm(schema, {
    defaults: { invoice: null },
    // An app uploads the file here, or sends it in a FormData; this one shows what it got.
    onSubmit: async ({ invoice }) => {
      toast.success('Invoice sent', { description: invoice?.name });
    },
  });

  return (
    <Form {...form.props} className="w-80">
      <form.Field name="invoice">
        {(field) => (
          <Field name={field.name} invalid={field.errors.length > 0}>
            <FieldLabel id={label}>Invoice</FieldLabel>
            <FileDropzone
              accept="application/pdf"
              aria-labelledby={label}
              invalid={field.errors.length > 0}
              // A new choice replaces the file: the form holds one.
              onFiles={(files) => field.onValueChange(files[0] ?? field.value)}
            >
              <FileDropzoneIcon>
                <UploadIcon />
              </FileDropzoneIcon>
              <FileDropzoneTitle>
                Drop the PDF here or <FileDropzoneAction>choose</FileDropzoneAction>
              </FileDropzoneTitle>
              <FileDropzoneHint>{field.value?.name ?? 'No file yet'}</FileDropzoneHint>
            </FileDropzone>
            <FieldDescription>The one your supplier sent, as it is.</FieldDescription>
            <FieldErrors errors={field.errors} />
          </Field>
        )}
      </form.Field>
      <Button {...form.submit} className="self-start">
        Send invoice
      </Button>
    </Form>
  );
}
