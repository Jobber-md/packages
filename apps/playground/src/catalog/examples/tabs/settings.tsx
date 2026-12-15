'use client';

import { Button } from '@jobber-space/components/button';
import {
  DataList,
  DataListItem,
  DataListItemLabel,
  DataListItemValue,
} from '@jobber-space/components/data-list';
import {
  Tabs,
  TabsBar,
  TabsEnd,
  TabsList,
  TabsPanel,
  TabsTab,
} from '@jobber-space/components/tabs';

// An invented shop's settings, a few facts on each tab.
const sections = [
  {
    value: 'general',
    label: 'General',
    facts: [
      ['Shop name', 'Northwind Bakery'],
      ['Contact email', 'hello@example.com'],
    ],
  },
  {
    value: 'payments',
    label: 'Payments',
    facts: [
      ['Currency', 'Euro'],
      ['Card payments', 'On'],
    ],
  },
  {
    value: 'shipping',
    label: 'Shipping',
    facts: [
      ['Free delivery from', '€50'],
      ['Couriers', '2'],
    ],
  },
];

export default function Settings() {
  return (
    <Tabs variant="line" defaultValue="general" className="w-full max-w-xl">
      <TabsBar>
        <TabsList aria-label="Settings">
          {sections.map((section) => (
            <TabsTab key={section.value} value={section.value}>
              {section.label}
            </TabsTab>
          ))}
        </TabsList>
        <TabsEnd>
          <Button variant="outline" tone="neutral" size="sm">
            Edit
          </Button>
        </TabsEnd>
      </TabsBar>
      {sections.map((section) => (
        <TabsPanel key={section.value} value={section.value} className="py-4">
          <DataList orientation="horizontal">
            {section.facts.map(([label, value]) => (
              <DataListItem key={label}>
                <DataListItemLabel>{label}</DataListItemLabel>
                <DataListItemValue>{value}</DataListItemValue>
              </DataListItem>
            ))}
          </DataList>
        </TabsPanel>
      ))}
    </Tabs>
  );
}
