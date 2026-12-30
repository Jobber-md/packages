import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFrame,
  TableFrameFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@jobber-space/components/table';
import { themeVariants } from '@jobber-space/components/variants';

import { attributes, boolean, given, look } from '../controls';
import { defineStory } from '../story';

const controls = {
  layout: look(themeVariants.table.layout),
  frame: boolean(true),
  selected: boolean(),
  caption: boolean(),
  size: look(themeVariants.table.size),
  // A long list in a box of 12rem: the body scrolls under the head.
  scroll: boolean(),
};

const rows = [
  ['Customer care basics', 'Published', '12 Nov'],
  ['Hotline script, wave 3', 'Draft', '10 Nov'],
  ['Product knowledge', 'Archived', '2 Oct'],
] as const;

export const tableStory = defineStory({
  slug: 'table',
  name: 'Table',
  category: 'data',
  about:
    'Rows and columns; in a frame for a list, `layout="cards"` turns rows into blocks on a phone',
  module: '@jobber-space/components/table',
  imports:
    'Table, TableBody, TableCaption, TableCell, TableFrame, TableFrameFooter, TableHead, TableHeader, TableRow',
  controls,
  render: ({ layout, frame, selected, caption, size, scroll }) => {
    const shown = scroll
      ? Array.from({ length: 4 }, (_, round) =>
          rows.map(
            ([name, status, changed]) =>
              [`${name}${round ? ` (${String(round + 1)})` : ''}`, status, changed] as const,
          ),
        ).flat()
      : rows;
    const table = (
      <Table layout={given(layout)} size={given(size)} maxHeight={scroll ? '12rem' : undefined}>
        {caption && <TableCaption>Tests changed this month</TableCaption>}
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-end">Changed</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {shown.map(([name, status, changed], index) => (
            <TableRow key={name} data-state={selected && index === 1 ? 'selected' : undefined}>
              <TableCell variant="name">{name}</TableCell>
              <TableCell variant="fact">{status}</TableCell>
              <TableCell variant="meta" className="text-end">
                {changed}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );

    return (
      <div className="w-full max-w-2xl">
        {frame ? (
          <TableFrame>
            {table}
            <TableFrameFooter>
              <span className="tabular-nums">1–3 of 3</span>
            </TableFrameFooter>
          </TableFrame>
        ) : (
          table
        )}
      </div>
    );
  },
  code: (values) => {
    const table = `<Table${attributes(controls, values, ['layout', 'size'])}${values.scroll ? ' maxHeight="12rem"' : ''}>${values.caption ? '\n  <TableCaption>Tests changed this month</TableCaption>' : ''}\n  <TableHeader>\n    <TableRow>\n      <TableHead>Name</TableHead>\n      <TableHead>Status</TableHead>\n      <TableHead className="text-end">Changed</TableHead>\n    </TableRow>\n  </TableHeader>\n  <TableBody>\n    <TableRow${values.selected ? ' data-state="selected"' : ''}>\n      <TableCell variant="name">Customer care basics</TableCell>\n      <TableCell variant="fact">Published</TableCell>\n      <TableCell variant="meta" className="text-end">12 Nov</TableCell>\n    </TableRow>\n  </TableBody>\n</Table>`;

    return values.frame
      ? `<TableFrame>\n${table.replaceAll(/^/gm, '  ')}\n  <TableFrameFooter>1–3 of 3</TableFrameFooter>\n</TableFrame>`
      : table;
  },
});
