'use client';

import { ScrollFade } from '@jobber-space/components/scroll-fade';
import { Tabs, TabsList, TabsTab } from '@jobber-space/components/tabs';

const sections = ['Overview', 'Calls', 'Transcripts', 'Tests', 'Courses', 'Billing', 'Settings'];

export default function TabsBar() {
  return (
    // On a narrow screen the tabs scroll sideways, the edges fading where more are hidden.
    <Tabs variant="line" defaultValue="Overview" className="w-72 border-b border-neutral">
      <ScrollFade>
        <TabsList aria-label="Account sections" className="-mb-px w-max">
          {sections.map((section) => (
            <TabsTab key={section} value={section}>
              {section}
            </TabsTab>
          ))}
        </TabsList>
      </ScrollFade>
    </Tabs>
  );
}
