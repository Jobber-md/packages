import { chartSeriesColor } from '@jobber-space/components/chart';
import { ColumnChart } from '@jobber-space/components/chart-column';

import { boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  series: options(['2', '1']),
  change: boolean(),
  stacked: boolean(),
  points: boolean(true),
};

// Invented counts of calls by day: weekdays busier than weekends.
const days = Array.from({ length: 14 }, (_, index) => {
  const weekend = index % 7 === 5 || index % 7 === 6;
  const dialled = (weekend ? 18 : 64) + ((index * 29) % 37);

  return { day: `Nov ${index + 1}`, dialled, reached: Math.round(dialled * 0.55) };
});

// The change from the day before: some under 0.
const changes = days.map((day, index) => {
  const before = days[index - 1] ?? day;

  return {
    day: day.day,
    dialled: day.dialled - before.dialled,
    reached: day.reached - before.reached,
  };
});

export const columnChartStory = defineStory({
  slug: 'column-chart',
  name: 'ColumnChart',
  category: 'data',
  about:
    'A column chart from data: axes, grid, legend, a group of columns per row and the bands with their tooltips',
  module: '@jobber-space/components/chart-column',
  imports: 'ColumnChart',
  controls,
  render: ({ series, change, stacked, points }) => (
    <ColumnChart
      data={change ? changes : days}
      x="day"
      series={
        series === '1'
          ? { dialled: { label: 'Dialled', color: chartSeriesColor(0) } }
          : {
              dialled: { label: 'Dialled', color: chartSeriesColor(0) },
              reached: { label: 'Reached', color: 'var(--bg-success)' },
            }
      }
      stacked={stacked}
      integer
      label="Calls by day"
      title={change ? 'Calls, change from the day before' : 'Calls by day'}
      points={points}
      className="w-full max-w-2xl"
    />
  ),
  code: (values) =>
    `<ColumnChart\n  data={${values.change ? 'changes' : 'days'}}\n  x="day"\n  series={{\n    dialled: { label: 'Dialled', color: chartSeriesColor(0) },${values.series === '1' ? '' : "\n    reached: { label: 'Reached', color: 'var(--bg-success)' },"}\n  }}${values.stacked ? '\n  stacked' : ''}\n  integer\n  label="Calls by day"\n  title="Calls by day"${values.points ? '' : '\n  points={false}'}\n/>`,
});
