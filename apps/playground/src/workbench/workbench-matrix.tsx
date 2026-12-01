import { cn } from '@jobber-space/components/utils';

import type { Control } from '#/catalog/controls';
import type { StoryEntry } from '#/catalog/story';
import { stageClass } from '#/home/story-preview';

function valuesOf(control: Control | undefined): readonly unknown[] {
  if (!control) {
    return [];
  }

  if (control.kind === 'boolean') {
    return [false, true];
  }

  return control.kind === 'options' ? control.options : [control.initial];
}

/**
 * Every value of the story's `matrix` controls side by side, a row per value of the first and
 * a column per value of the second, if it has one; the other controls as the panel sets them.
 */
export function WorkbenchMatrix({
  story,
  values,
}: {
  story: StoryEntry;
  values: Record<string, unknown>;
}) {
  const [rowKey, columnKey] = story.matrix ?? [];

  if (!rowKey) {
    return null;
  }

  // A row per value of the first control; a column per value of the second, or one column.
  const rows = valuesOf(story.controls[rowKey]);
  const columns = columnKey ? valuesOf(story.controls[columnKey]) : [undefined];

  const cell = (row: unknown, column: unknown) => {
    const cellValues = { ...values, [rowKey]: row, ...(columnKey && { [columnKey]: column }) };

    return (
      <td
        key={String(column)}
        className={cn('p-5 align-middle', stageClass(story.stage?.(cellValues) ?? 'surface'))}
      >
        <div className="flex items-center">{story.render(cellValues)}</div>
      </td>
    );
  };

  return (
    <section className="flex flex-col gap-3" aria-labelledby="matrix-title">
      <h2 id="matrix-title" className="flex items-baseline gap-3 text-heading-3 text-neutral">
        All variants
        <span className="font-mono text-sm font-normal text-neutral-muted">
          {columnKey ? `${rowKey} × ${columnKey}` : rowKey}
        </span>
      </h2>
      <div className="overflow-x-auto rounded-xl border border-neutral">
        <table className="w-full border-collapse">
          {columnKey && (
            <thead>
              <tr className="bg-surface">
                <th scope="col" className="w-0">
                  <span className="sr-only">{rowKey}</span>
                </th>
                {columns.map((column) => (
                  <th
                    key={String(column)}
                    scope="col"
                    className="px-5 py-2.5 text-left font-mono text-xs font-normal text-neutral-muted"
                  >
                    {String(column)}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {rows.map((row) => (
              <tr
                key={String(row)}
                className={cn('border-t border-neutral', !columnKey && 'first:border-t-0')}
              >
                <th
                  scope="row"
                  className="w-0 bg-surface px-5 py-2.5 text-left font-mono text-xs font-normal whitespace-nowrap text-neutral-muted"
                >
                  {String(row)}
                </th>
                {columns.map((column) => cell(row, column))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
