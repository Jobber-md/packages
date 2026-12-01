import { PlusIcon } from 'lucide-react';

import { Badge } from '@jobber-space/components/badge';
import { Button } from '@jobber-space/components/button';
import {
  PageHeader,
  PageHeaderActions,
  PageHeaderDescription,
  PageHeaderMeta,
  PageHeaderTitle,
} from '@jobber-space/components/page-header';
import { pageHeaderStyles } from '@jobber-space/components/page-header/styles';

import { attributes, boolean, options, text, variantsOf } from '../controls';
import { defineStory } from '../story';

const controls = {
  ...variantsOf(pageHeaderStyles, ['layout']),
  actions: options(['two', 'five', 'none']),
  meta: boolean(true),
  description: boolean(true),
  title: text('Customer care'),
};

const more = ['Preview', 'Duplicate', 'Assign'];

export const pageHeaderStory = defineStory({
  slug: 'page-header',
  name: 'PageHeader',
  category: 'layout',
  about: 'The top of a page: its title, a line of status, a description and the actions',
  module: '@jobber-space/components/page-header',
  imports: 'PageHeader, PageHeaderActions, PageHeaderDescription, PageHeaderMeta, PageHeaderTitle',
  controls,
  matrix: ['layout', 'actions'],
  render: ({ layout, actions, meta, description, title }) => (
    <PageHeader layout={layout} className="w-full max-w-3xl">
      {meta && (
        <PageHeaderMeta>
          <Badge tone="success">Published</Badge>
          <span>Changed 3 hours ago</span>
        </PageHeaderMeta>
      )}
      {/* The workbench has its own h1: a sample under it is a level-2 heading. */}
      <PageHeaderTitle aria-level={2}>{title}</PageHeaderTitle>
      {description && (
        <PageHeaderDescription>Twelve materials and two tests.</PageHeaderDescription>
      )}
      {actions !== 'none' && (
        <PageHeaderActions>
          <Button variant="outline" tone="neutral">
            Export
          </Button>
          {actions === 'five' &&
            more.map((label) => (
              <Button key={label} variant="outline" tone="neutral">
                {label}
              </Button>
            ))}
          <Button>
            <PlusIcon aria-hidden />
            New test
          </Button>
        </PageHeaderActions>
      )}
    </PageHeader>
  ),
  code: (values) =>
    `<PageHeader${attributes(controls, values, ['layout'])}>${values.meta ? '\n  <PageHeaderMeta>\n    <Badge tone="success">Published</Badge>\n    <span>Changed 3 hours ago</span>\n  </PageHeaderMeta>' : ''}\n  <PageHeaderTitle>${values.title}</PageHeaderTitle>${values.description ? '\n  <PageHeaderDescription>Twelve materials and two tests.</PageHeaderDescription>' : ''}${values.actions === 'none' ? '' : `\n  <PageHeaderActions>\n    <Button variant="outline" tone="neutral">Export</Button>${values.actions === 'five' ? '\n    …' : ''}\n    <Button>New test</Button>\n  </PageHeaderActions>`}\n</PageHeader>`,
});
