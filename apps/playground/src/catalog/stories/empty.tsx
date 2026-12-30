import { ClipboardListIcon } from 'lucide-react';

import { Button } from '@jobber-space/components/button';
import {
  Empty,
  EmptyActions,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@jobber-space/components/empty';
import { IconTile } from '@jobber-space/components/icon-tile';
import { themeVariants } from '@jobber-space/components/variants';

import { attributes, boolean, given, look, options, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  size: look(themeVariants.empty.size),
  layout: look(themeVariants.empty.layout),
  variant: look(themeVariants.empty.variant),
  fill: boolean(false),
  tone: options(themeVariants.tone, 'neutral'),
  icon: boolean(true),
  action: boolean(true),
  title: text('No tests yet'),
  description: text('When a trainer assigns a test, it shows up here and in the bell.'),
};

// The icon's size by where it stands: beside the text in a line, over it on a page.
const iconSize = (layout: string, size: string) =>
  layout === 'inline' ? 'sm' : size === 'page' ? 'xl' : 'lg';

export const emptyStory = defineStory({
  slug: 'empty',
  name: 'Empty',
  category: 'feedback',
  about: 'A message in place of content: what isn’t here, and what to do about it',
  module: '@jobber-space/components/empty',
  imports: 'Empty, EmptyActions, EmptyDescription, EmptyHeader, EmptyTitle',
  controls,
  render: ({ size, layout, variant, fill, tone, icon, action, title, description }) => (
    <div className="flex min-h-56 w-full max-w-lg flex-col">
      <Empty size={given(size)} layout={given(layout)} variant={given(variant)} fill={fill}>
        {icon && (
          <IconTile
            variant="soft"
            tone={tone}
            size={iconSize(layout, size)}
            className="rounded-full"
          >
            <ClipboardListIcon aria-hidden />
          </IconTile>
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
    `<Empty${attributes(controls, values, ['size', 'layout', 'variant', 'fill'])}>\n${values.icon ? `  <IconTile variant="soft"${attributes(controls, values, ['tone'])} size="${iconSize(values.layout, values.size)}" className="rounded-full" >\n    <ClipboardListIcon aria-hidden />\n  </IconTile>\n` : ''}  <EmptyHeader>\n    <EmptyTitle>${values.title}</EmptyTitle>\n    <EmptyDescription>${values.description}</EmptyDescription>\n  </EmptyHeader>${values.action ? '\n  <EmptyActions>…</EmptyActions>' : ''}\n</Empty>`,
});
