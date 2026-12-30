import {
  Tabs,
  TabsBar,
  TabsList,
  TabsPanel,
  TabsTab,
  TabsTabCount,
} from '@jobber-space/components/tabs';

import { variants } from '#/variants';

import { attributes, boolean, given, look, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  variant: look(variants.tabs.variant),
  size: look(variants.tabs.size),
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
  imports: 'Tabs, TabsBar, TabsList, TabsPanel, TabsTab',
  controls,
  render: ({ variant, size, orientation, counts }) => {
    const list = (
      <TabsList aria-label="Tests by status">
        {tabs.map((tab) => (
          <TabsTab key={tab.value} value={tab.value}>
            {tab.label}
            {counts && <TabsTabCount>{tab.count}</TabsTabCount>}
          </TabsTab>
        ))}
      </TabsList>
    );

    return (
      <Tabs
        variant={given(variant)}
        size={given(size)}
        orientation={orientation}
        defaultValue="assigned"
        className="w-96"
      >
        {variant === 'line' && orientation === 'horizontal' ? <TabsBar>{list}</TabsBar> : list}
        {tabs.map((tab) => (
          <TabsPanel key={tab.value} value={tab.value} className="py-3 text-md">
            {tab.panel}
          </TabsPanel>
        ))}
      </Tabs>
    );
  },
  code: (values) => {
    const bar = values.variant === 'line' && values.orientation === 'horizontal';
    const count = (number: number) =>
      values.counts ? `<TabsTabCount>${number}</TabsTabCount>` : '';

    const list = [
      '<TabsList aria-label="Tests by status">',
      `  <TabsTab value="assigned">Assigned${count(3)}</TabsTab>`,
      `  <TabsTab value="pending">Pending${count(1)}</TabsTab>`,
      '</TabsList>',
    ];

    const top = bar ? ['<TabsBar>', ...list.map((line) => `  ${line}`), '</TabsBar>'] : list;

    return `<Tabs${attributes(controls, values, ['variant', 'size', 'orientation'])} defaultValue="assigned">\n${top.map((line) => `  ${line}`).join('\n')}\n  <TabsPanel value="assigned">…</TabsPanel>\n</Tabs>`;
  },
});
