import { ArchiveIcon, CopyIcon, PencilIcon } from 'lucide-react';

import {
  RowMenu,
  RowMenuContent,
  RowMenuItem,
  RowMenuSeparator,
  RowMenuTitle,
  RowMenuTrigger,
} from '@jobber-space/components/row-menu';

import { attributes, boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  variant: options(['ghost', 'outline']),
  size: options(['sm', 'md']),
  align: options(['end', 'start', 'center']),
  danger: boolean(true),
};

export const rowMenuStory = defineStory({
  slug: 'row-menu',
  name: 'RowMenu',
  category: 'actions',
  about: 'The ⋯ of a row: a menu under the button, a bottom sheet on a small touch screen',
  module: '@jobber-space/components/row-menu',
  imports: 'RowMenu, RowMenuContent, RowMenuItem, RowMenuSeparator, RowMenuTitle, RowMenuTrigger',
  controls,
  matrix: ['variant', 'size'],
  render: ({ variant, size, align, danger }) => (
    <RowMenu>
      <RowMenuTrigger aria-label="Actions for Customer care basics" variant={variant} size={size} />
      <RowMenuContent align={align}>
        <RowMenuTitle>Customer care basics</RowMenuTitle>
        <RowMenuItem>
          <PencilIcon aria-hidden />
          Edit
        </RowMenuItem>
        <RowMenuItem>
          <CopyIcon aria-hidden />
          Duplicate
        </RowMenuItem>
        {danger && (
          <>
            <RowMenuSeparator />
            <RowMenuItem tone="danger">
              <ArchiveIcon aria-hidden />
              Archive
            </RowMenuItem>
          </>
        )}
      </RowMenuContent>
    </RowMenu>
  ),
  code: (values) =>
    `<RowMenu>\n  <RowMenuTrigger aria-label="Actions for Customer care basics"${attributes(controls, values, ['variant', 'size'])} />\n  <RowMenuContent${attributes(controls, values, ['align'])}>\n    <RowMenuTitle>Customer care basics</RowMenuTitle>\n    <RowMenuItem onClick={edit}>\n      <PencilIcon aria-hidden />\n      Edit\n    </RowMenuItem>\n    <RowMenuItem onClick={duplicate}>\n      <CopyIcon aria-hidden />\n      Duplicate\n    </RowMenuItem>${values.danger ? '\n    <RowMenuSeparator />\n    <RowMenuItem tone="danger" onClick={archive}>\n      <ArchiveIcon aria-hidden />\n      Archive\n    </RowMenuItem>' : ''}\n  </RowMenuContent>\n</RowMenu>`,
});
