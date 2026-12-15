'use client';

import { useState } from 'react';

import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from '@jobber-space/components/segmented-control';

const tasks = [
  { title: 'Call back Ana Rusu', when: 'Today' },
  { title: 'Send the March invoice', when: 'Today' },
  { title: 'Renew the domain', when: 'This week' },
  { title: 'Plan the team offsite', when: 'Next month' },
];

export default function ViewSwitch() {
  const [range, setRange] = useState<'today' | 'all'>('today');

  const shown = range === 'today' ? tasks.filter((task) => task.when === 'Today') : tasks;

  return (
    <div className="flex w-80 flex-col gap-3">
      <SegmentedControl
        aria-label="Tasks to show"
        value={range}
        // The value's type allows null, for nothing checked, which a view switch never is.
        onValueChange={(next) => next && setRange(next)}
        className="self-start"
      >
        <SegmentedControlIndicator />
        <SegmentedControlItem value="today">Today</SegmentedControlItem>
        <SegmentedControlItem value="all">All tasks</SegmentedControlItem>
      </SegmentedControl>
      <ul className="flex flex-col gap-1 text-md text-neutral">
        {shown.map((task) => (
          <li key={task.title}>{task.title}</li>
        ))}
      </ul>
    </div>
  );
}
