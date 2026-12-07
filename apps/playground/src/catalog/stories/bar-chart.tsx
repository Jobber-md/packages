import { chartSeriesColor } from '@jobber-space/components/chart';
import { BarChart, BarChartSkeleton } from '@jobber-space/components/chart-bar';
import { cn } from '@jobber-space/components/utils';

import { boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  series: options(['1', '2', '3']),
  stacked: boolean(),
  labels: options(['long', 'short']),
  width: options(['wide', 'narrow']),
  points: boolean(true),
  loading: boolean(),
};

// Invented outcomes of calls, by the way the call came: the long names are why bars lie down.
const outcomes = [
  {
    outcome: 'Asked to be called back later, at a time of their own choosing',
    short: 'Call back later',
    inbound: 64,
    outbound: 41,
    transferred: 12,
  },
  {
    outcome: 'Already a customer of another company and not interested in switching',
    short: 'Has another provider',
    inbound: 22,
    outbound: 57,
    transferred: 4,
  },
  {
    outcome: 'No answer',
    short: 'No answer',
    inbound: 0,
    outbound: 48,
    transferred: 0,
  },
  {
    outcome: 'Wrong number, or the person named in the record no longer lives there',
    short: 'Wrong number',
    inbound: 3,
    outbound: 19,
    transferred: 2,
  },
  {
    outcome: 'Agreed to a meeting with a consultant',
    short: 'Meeting set',
    inbound: 31,
    outbound: 16,
    transferred: 9,
  },
  {
    outcome: 'Asked to be removed from every list',
    short: 'Do not call',
    inbound: 5,
    outbound: 11,
    transferred: 1,
  },
];

const allSeries = {
  inbound: { label: 'Inbound', color: chartSeriesColor(0) },
  outbound: { label: 'Outbound', color: chartSeriesColor(1) },
  transferred: { label: 'Transferred', color: chartSeriesColor(2) },
};

const seriesOf = (count: string) =>
  count === '1'
    ? { inbound: allSeries.inbound }
    : count === '2'
      ? { inbound: allSeries.inbound, outbound: allSeries.outbound }
      : allSeries;

export const barChartStory = defineStory({
  slug: 'bar-chart',
  name: 'BarChart',
  category: 'data',
  about:
    'A bar chart from data: ColumnChart on its side, for long category names, side by side or stacked',
  module: '@jobber-space/components/chart-bar',
  imports: 'BarChart, BarChartSkeleton',
  controls,
  render: ({ series, stacked, labels, width, points, loading }) => {
    const className = cn('w-full', width === 'wide' ? 'max-w-2xl' : 'max-w-xs');
    const bars = stacked ? 1 : Number(series);

    return loading ? (
      <BarChartSkeleton rows={outcomes.length} bars={bars} className={className} />
    ) : (
      <BarChart
        data={outcomes}
        x={labels === 'long' ? 'outcome' : 'short'}
        series={seriesOf(series)}
        stacked={stacked}
        integer
        label="Calls by outcome"
        title="Calls by outcome"
        description="Last 30 days"
        points={points}
        className={className}
      />
    );
  },
  code: (values) =>
    values.loading
      ? `<BarChartSkeleton rows={outcomes.length}${values.stacked || values.series === '1' ? '' : ` bars={${values.series}}`} />`
      : `<BarChart\n  data={outcomes}\n  x="${values.labels === 'long' ? 'outcome' : 'short'}"\n  series={{\n    inbound: { label: 'Inbound', color: chartSeriesColor(0) },${values.series === '1' ? '' : "\n    outbound: { label: 'Outbound', color: chartSeriesColor(1) },"}${values.series === '3' ? "\n    transferred: { label: 'Transferred', color: chartSeriesColor(2) }," : ''}\n  }}${values.stacked ? '\n  stacked' : ''}\n  integer\n  label="Calls by outcome"\n  title="Calls by outcome"${values.points ? '' : '\n  points={false}'}\n/>`,
});
