import { chartSeriesColor } from '@jobber-space/components/chart';
import { LineChart } from '@jobber-space/components/chart-line';

import { boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  series: options(['2', '1']),
  dots: boolean(),
  points: boolean(true),
  legend: boolean(true),
};

// Invented days: a pass rate and an average score, a day without either.
const days = Array.from({ length: 21 }, (_, index) => {
  const rate = index === 9 ? null : 42 + ((index * 37) % 50);

  return { day: `Oct ${index + 6}`, rate, score: rate === null ? null : Math.min(rate + 11, 100) };
});

export const lineChartStory = defineStory({
  slug: 'line-chart',
  name: 'LineChart',
  category: 'data',
  about:
    'A line chart from data: axes, grid, legend, lines and the points with their tooltips, from rows and series',
  module: '@jobber-space/components/chart-line',
  imports: 'LineChart',
  controls,
  render: ({ series, dots, points, legend }) => (
    <LineChart
      data={days}
      x="day"
      series={
        series === '1'
          ? { rate: { label: 'Pass rate', color: chartSeriesColor(0) } }
          : {
              rate: { label: 'Pass rate', color: chartSeriesColor(0) },
              score: { label: 'Average score', color: 'var(--bg-success)' },
            }
      }
      max={100}
      format={(value) => `${String(value)} %`}
      label="Trend by day"
      title="Trend by day"
      dots={dots}
      points={points}
      legend={legend}
      className="w-full max-w-2xl"
    />
  ),
  code: (values) =>
    `<LineChart\n  data={days}\n  x="day"\n  series={{\n    rate: { label: 'Pass rate', color: chartSeriesColor(0) },${values.series === '1' ? '' : "\n    score: { label: 'Average score', color: 'var(--bg-success)' },"}\n  }}\n  max={100}\n  format={(value) => \`\${value} %\`}\n  label="Trend by day"\n  title="Trend by day"${values.dots ? '\n  dots' : ''}${values.points ? '' : '\n  points={false}'}${values.legend ? '' : '\n  legend={false}'}\n/>`,
});
