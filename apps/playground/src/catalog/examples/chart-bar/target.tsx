'use client';

import { Chart, ChartDescription, ChartHeader, ChartTitle } from '@jobber-space/components/chart';
import {
  ChartBar,
  ChartBarFill,
  ChartBarHeader,
  ChartBarLabel,
  ChartBarMark,
  ChartBars,
  ChartBarTrack,
  ChartBarValue,
} from '@jobber-space/components/chart-bar';

// Invented sales this quarter, in thousands of euros, against a target of 120 for each.
const people = [
  { name: 'Ana Popescu', sales: 148 },
  { name: 'Ion Ceban', sales: 121 },
  { name: 'Maria Rusu', sales: 96 },
  { name: 'Victor Lungu', sales: 74 },
];

const target = 120;

// The track's end is the best result, so the longest bar fills it.
const max = Math.max(target, ...people.map((person) => person.sales));

export default function Target() {
  return (
    <Chart className="w-full max-w-lg">
      <ChartHeader>
        <ChartTitle>Sales this quarter</ChartTitle>
        <ChartDescription>The line on each bar is the target, €{target}k.</ChartDescription>
      </ChartHeader>
      <ChartBars max={max}>
        {people.map((person) => (
          <ChartBar key={person.name}>
            <ChartBarHeader>
              <ChartBarLabel>{person.name}</ChartBarLabel>
              <ChartBarValue>€{person.sales}k</ChartBarValue>
            </ChartBarHeader>
            <ChartBarTrack>
              <ChartBarFill
                value={person.sales}
                // A role, not a category colour: the target is met.
                color={person.sales >= target ? 'var(--bg-success)' : undefined}
              />
              <ChartBarMark value={target} />
            </ChartBarTrack>
          </ChartBar>
        ))}
      </ChartBars>
    </Chart>
  );
}
