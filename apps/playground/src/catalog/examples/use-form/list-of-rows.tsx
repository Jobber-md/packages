'use client';

import { PlusIcon, Trash2Icon } from 'lucide-react';

import { Button } from '@jobber-space/components/button';
import { FieldErrors } from '@jobber-space/components/field';
import { FieldLegend, FieldSet } from '@jobber-space/components/fieldset';
import { Form } from '@jobber-space/components/form';
import { SortableHandle, SortableItem, SortableList } from '@jobber-space/components/sortable';
import { toast } from '@jobber-space/components/toast';
import { DateField } from '@jobber-space/form/fields/date-field';
import { TextField } from '@jobber-space/form/fields/text-field';
import { subField, useFieldList, useForm, useFormStore } from '@jobber-space/form/use-form';

interface Session {
  title: string;
  /** `'2026-11-01'`, `null` until chosen. */
  day: string | null;
}

interface Values {
  sessions: Session[];
}

const blank: Session = { title: '', day: null };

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
      const { sessions } = value as Values;

      const issues = [
        ...(sessions.length === 0 ? [{ path: ['sessions'], message: 'Add a session.' }] : []),
        ...sessions.flatMap(({ title }, index) =>
          title.trim() === ''
            ? [{ path: ['sessions', index, 'title'], message: 'Enter a title.' }]
            : [],
        ),
      ];

      return issues.length > 0 ? { issues } : { value: value as Values };
    },
  },
};

export default function ListOfRows() {
  const form = useForm(schema, {
    defaults: {
      sessions: [
        { title: 'Meeting the team', day: '2026-11-02' },
        { title: 'The first call', day: '2026-11-03' },
        { title: 'Questions and answers', day: null },
      ],
    },
    // An invented server, which has a session called "The first call" already.
    onSubmit: async ({ sessions }) => {
      const taken = sessions.findIndex(({ title }) => title === 'The first call');

      if (taken === -1) {
        toast.success(`${sessions.length} sessions planned`);

        return { ok: true } as const;
      }

      return {
        ok: false,
        error: {
          detail: 'A session is planned already.',
          fields: { [`sessions.${taken}.title`]: ['This session is planned already.'] },
        },
      } as const;
    },
  });
  const pending = useFormStore(form, (state) => state.pending);
  const sessions = useFieldList(form.field('sessions'));
  const keys = sessions.rows.map((row) => row.key);
  const nameOf = (key: string) => `session ${keys.indexOf(key) + 1}`;

  return (
    <Form {...form.props} className="w-lg max-w-full">
      <FieldSet>
        <FieldLegend>Sessions, in order</FieldLegend>
        <SortableList
          value={keys}
          onValueChange={sessions.reorder}
          label={nameOf}
          render={<ol />}
          className="flex flex-col gap-3"
        >
          {(shown) =>
            shown.map((key) => {
              const row = sessions.rows.find((one) => one.key === key);

              return row ? (
                <SortableItem
                  key={key}
                  value={key}
                  render={<li />}
                  className="flex items-start gap-2 rounded-lg border border-neutral bg-surface p-3"
                >
                  <SortableHandle value={key} aria-label={`Move ${nameOf(key)}`} />
                  <div className="grid min-w-0 flex-1 grid-cols-2 gap-3">
                    <TextField field={subField(row.field, 'title')} label="Title" required />
                    <DateField field={subField(row.field, 'day')} label="Day" />
                  </div>
                  <Button
                    variant="ghost"
                    tone="neutral"
                    aria-label={`Remove ${nameOf(key)}`}
                    onClick={() => sessions.remove(key)}
                  >
                    <Trash2Icon aria-hidden />
                  </Button>
                </SortableItem>
              ) : null;
            })
          }
        </SortableList>
        <FieldErrors errors={sessions.errors} />
      </FieldSet>
      <Button
        variant="outline"
        tone="neutral"
        className="self-start"
        onClick={() => sessions.append(blank)}
      >
        <PlusIcon aria-hidden />
        Add a session
      </Button>
      <Button {...form.submit} disabled={pending} className="self-start">
        Plan the sessions
      </Button>
    </Form>
  );
}
