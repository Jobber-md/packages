import { Chart, ChartDescription, ChartHeader, ChartTitle } from '@jobber-space/components/chart';
import {
  ChartBar,
  ChartBarFill,
  ChartBarHeader,
  ChartBarLabel,
  ChartBarMark,
  ChartBarNote,
  ChartBars,
  ChartBarTrack,
  ChartBarValue,
} from '@jobber-space/components/chart-bar';
import { cn } from '@jobber-space/components/utils';

import { boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  width: options(['wide', 'narrow']),
  notes: boolean(true),
  mark: boolean(true),
};

// Bars are HTML: a long name is cut, the numbers stay; 0 % and 100 % reach the ends.
const rows = [
  { test: 'Sales Day 4', score: 86, passed: 31, people: 36 },
  {
    test: 'Hotline basics: greeting, identification and the first question of the caller',
    score: 74,
    passed: 20,
    people: 27,
  },
  { test: 'Retention script', score: 61, passed: 11, people: 18 },
  { test: 'Complaints, new version', score: 0, passed: 0, people: 4 },
  { test: 'Order intake', score: 100, passed: 9, people: 9 },
];

export const chartBarStory = defineStory({
  slug: 'chart-bar',
  name: 'ChartBars',
  category: 'data',
  about:
    'Horizontal bars on 0–100 % in HTML, the numbers as text; a narrow list moves the note under the name',
  module: '@jobber-space/components/chart-bar',
  imports:
    'ChartBar, ChartBarFill, ChartBarHeader, ChartBarLabel, ChartBarMark, ChartBarNote, ChartBars, ChartBarTrack, ChartBarValue',
  controls,
  render: ({ width, notes, mark }) => (
    <Chart className={cn('w-full', width === 'wide' ? 'max-w-2xl' : 'max-w-xs')}>
      <ChartHeader>
        <ChartTitle>Average score</ChartTitle>
        {mark && <ChartDescription>The line on each bar is the pass mark, 80 %.</ChartDescription>}
      </ChartHeader>
      <ChartBars>
        {rows.map((row, index) => (
          <ChartBar key={row.test}>
            <ChartBarHeader>
              <ChartBarLabel>{row.test}</ChartBarLabel>
              {notes && (
                <ChartBarNote>
                  {row.passed} of {row.people}
                </ChartBarNote>
              )}
              <ChartBarValue>{row.score} %</ChartBarValue>
            </ChartBarHeader>
            <ChartBarTrack>
              <ChartBarFill
                value={row.score}
                // The best row in the role that means it.
                color={index === rows.length - 1 ? 'var(--bg-success)' : undefined}
              />
              {mark && <ChartBarMark value={80} />}
            </ChartBarTrack>
          </ChartBar>
        ))}
      </ChartBars>
    </Chart>
  ),
  code: (values) =>
    `<Chart>\n  <ChartHeader>\n    <ChartTitle>Average score</ChartTitle>\n  </ChartHeader>\n  <ChartBars>\n    <ChartBar>\n      <ChartBarHeader>\n        <ChartBarLabel>Sales Day 4</ChartBarLabel>${values.notes ? '\n        <ChartBarNote>31 of 36</ChartBarNote>' : ''}\n        <ChartBarValue>86 %</ChartBarValue>\n      </ChartBarHeader>\n      <ChartBarTrack>\n        <ChartBarFill value={86} />${values.mark ? '\n        <ChartBarMark value={80} />' : ''}\n      </ChartBarTrack>\n    </ChartBar>\n    …\n  </ChartBars>\n</Chart>`,
});
