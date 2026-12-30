import { Tabs, TabsList, TabsPanel, TabsTab, TabsTabCount } from '@jobber-space/components/tabs';
import { themeVariants } from '@jobber-space/components/variants';

import { cn } from '#/lib/cn';

import { attributes, boolean, given, look, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  variant: look(themeVariants.tabs.variant),
  size: look(themeVariants.tabs.size),
  orientation: options(['horizontal', 'vertical']),
  counts: boolean(),
};

const tabs = [
  { value: 'assigned', label: 'Assigned', count: 3, panel: '3 tests assigned.' },
  { value: 'pending', label: 'Pending', count: 1, panel: '1 test pending review.' },
  { value: 'completed', label: 'Completed', count: 12, panel: '12 tests completed.' },
];

export const tabsStory = defineStory({
  slug: 'tabs',
  name: 'Tabs',
  category: 'navigation',
  about: 'Panels of one page behind tabs: segmented, or a line under a bar',
  module: '@jobber-space/components/tabs',
  imports: 'Tabs, TabsList, TabsPanel, TabsTab',
  controls,
  render: ({ variant, size, orientation, counts }) => (
    <Tabs
      variant={given(variant)}
      size={given(size)}
      orientation={orientation}
      defaultValue="assigned"
      className={cn(
        'w-96',
        variant === 'line' && orientation === 'horizontal' && 'border-b border-neutral',
      )}
    >
      <TabsList
        aria-label="Tests by status"
        className={cn(variant === 'line' && orientation === 'horizontal' && '-mb-px')}
      >
        {tabs.map((tab) => (
          <TabsTab key={tab.value} value={tab.value}>
            {tab.label}
            {counts && <TabsTabCount>{tab.count}</TabsTabCount>}
          </TabsTab>
        ))}
      </TabsList>
      {tabs.map((tab) => (
        <TabsPanel key={tab.value} value={tab.value} className="py-3 text-md">
          {tab.panel}
        </TabsPanel>
      ))}
    </Tabs>
  ),
  code: (values) =>
    `<Tabs${attributes(controls, values, ['variant', 'size', 'orientation'])} defaultValue="assigned">\n  <TabsList aria-label="Tests by status">\n    <TabsTab value="assigned">Assigned${values.counts ? '<TabsTabCount>3</TabsTabCount>' : ''}</TabsTab>\n    <TabsTab value="pending">Pending${values.counts ? '<TabsTabCount>1</TabsTabCount>' : ''}</TabsTab>\n  </TabsList>\n  <TabsPanel value="assigned">…</TabsPanel>\n</Tabs>`,
});
