import { ClipboardListIcon } from 'lucide-react';

import { Button } from '@jobber-space/components/button';
import {
  Empty,
  EmptyActions,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@jobber-space/components/empty';
import { emptyStyles } from '@jobber-space/components/empty/styles';
import { IconStack } from '@jobber-space/components/icon-stack';
import { iconStackStyles } from '@jobber-space/components/icon-stack/styles';

import { attributes, boolean, text, variantsOf } from '../controls';
import { defineStory } from '../story';

const controls = {
  ...variantsOf(emptyStyles, ['size', 'layout', 'appearance', 'fill']),
  ...variantsOf(iconStackStyles, ['tone']),
  icon: boolean(true),
  action: boolean(true),
  title: text('No tests yet'),
  description: text('When a trainer assigns a test, it shows up here and in the bell.'),
};

// The icon's size by where it stands: beside the text in a line, over it on a page.
const iconSize = (layout: string, size: string) =>
  layout === 'inline' ? 'sm' : size === 'page' ? 'lg' : 'md';

export const emptyStory = defineStory({
  slug: 'empty',
  name: 'Empty',
  category: 'feedback',
  about: 'A message in place of content: what isn’t here, and what to do about it',
  module: '@jobber-space/components/empty',
  imports: 'Empty, EmptyActions, EmptyDescription, EmptyHeader, EmptyTitle',
  controls,
  matrix: ['layout', 'appearance'],
  render: ({ size, layout, appearance, fill, tone, icon, action, title, description }) => (
    <div className="flex min-h-56 w-full max-w-lg flex-col">
      <Empty size={size} layout={layout} appearance={appearance} fill={fill}>
        {icon && (
          <IconStack tone={tone} size={iconSize(layout, size)} className="shrink-0">
            <ClipboardListIcon aria-hidden />
          </IconStack>
        )}
        <EmptyHeader>
          <EmptyTitle level={3}>{title}</EmptyTitle>
          <EmptyDescription>{description}</EmptyDescription>
        </EmptyHeader>
        {action && (
          <EmptyActions>
            <Button variant="outline" tone="neutral" size="sm">
              Browse the catalogue
            </Button>
          </EmptyActions>
        )}
      </Empty>
    </div>
  ),
  code: (values) =>
    `<Empty${attributes(controls, values, ['size', 'layout', 'appearance', 'fill'])}>\n${values.icon ? `  <IconStack${attributes(controls, values, ['tone'])} size="${iconSize(values.layout, values.size)}">\n    <ClipboardListIcon aria-hidden />\n  </IconStack>\n` : ''}  <EmptyHeader>\n    <EmptyTitle>${values.title}</EmptyTitle>\n    <EmptyDescription>${values.description}</EmptyDescription>\n  </EmptyHeader>${values.action ? '\n  <EmptyActions>…</EmptyActions>' : ''}\n</Empty>`,
});
