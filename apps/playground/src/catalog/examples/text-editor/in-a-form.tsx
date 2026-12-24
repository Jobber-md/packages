'use client';

import dynamic from 'next/dynamic';

import { Button } from '@jobber-space/components/button';
import { FieldErrors, FieldLabel } from '@jobber-space/components/field';
import { Form } from '@jobber-space/components/form';
import { Skeleton } from '@jobber-space/components/skeleton';
import { toast } from '@jobber-space/components/toast';
import type { JSONContent } from '@jobber-space/editor';
import { FormField } from '@jobber-space/form/form-field';
import { useForm } from '@jobber-space/form/use-form';

/*
 * The editor loads in the browser only, and only on the page that writes: Tiptap's React
 * binding reads Math.random() while rendering, which a server render refuses.
 */
const TextEditor = dynamic(() => import('@jobber-space/editor').then((mod) => mod.TextEditor), {
  ssr: false,
  loading: () => <Skeleton className="h-40 w-full rounded-lg" />,
});

interface Values {
  answer: JSONContent | null;
}

/** Whether a text holds any words: an empty editor still stores an empty paragraph. */
function hasText(doc: JSONContent): boolean {
  return Boolean(doc.text?.trim()) || (doc.content ?? []).some(hasText);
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
      const { answer } = value as Values;

      return answer && hasText(answer)
        ? { value: value as Values }
        : { issues: [{ path: ['answer'], message: 'Write the answer.' }] };
    },
  },
};

export default function InAForm() {
  const form = useForm(schema, {
    defaults: { answer: null },
    // An app stores the JSON as it is; this one says it got it.
    onSubmit: async ({ answer }) => {
      toast.success('Answer published', {
        description: `${answer?.content?.length ?? 0} blocks`,
      });
    },
  });

  return (
    <Form {...form.props} className="w-full max-w-xl">
      <FormField field={form.field('answer')}>
        {({ value, errors, onValueChange }) => (
          <>
            <FieldLabel>How do I return an order?</FieldLabel>
            {/* The editor reads its value once and owns it after: the form follows its changes. */}
            <TextEditor
              defaultValue={value}
              onChange={(doc) => onValueChange(doc)}
              placeholder="Write the answer customers will read…"
              features={{ tables: false, media: false }}
              size="sm"
            />
            <FieldErrors errors={errors} />
          </>
        )}
      </FormField>
      <Button {...form.submit} className="self-start">
        Publish answer
      </Button>
    </Form>
  );
}
