import {
  Chart,
  ChartAxisX,
  ChartAxisXTick,
  ChartAxisY,
  ChartAxisYTick,
  ChartGrid,
  ChartGridLine,
  ChartHeader,
  ChartLegend,
  ChartLegendItem,
  ChartLegendSwatch,
  ChartPlot,
  ChartPlotArea,
  ChartPoint,
  ChartPointDot,
  ChartPoints,
  ChartPointTooltip,
  ChartPointTrigger,
  ChartTitle,
  ChartTooltipItem,
  ChartTooltipLabel,
  ChartTooltipList,
  ChartTooltipSwatch,
  ChartTooltipTitle,
  ChartTooltipValue,
  chartSeriesColor,
  PERCENT_TICKS,
} from '@jobber-space/components/chart';
import { ChartDot, ChartLine } from '@jobber-space/components/chart-line';

import { boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  series: options(['2', '1']),
  gaps: boolean(true),
  dots: boolean(true),
  points: boolean(true),
};

const allSeries = [
  { key: 'rate', label: 'Pass rate', paint: chartSeriesColor(0) },
  // "Passed" means something: its role, not a category colour.
  { key: 'score', label: 'Average score', paint: 'var(--bg-success)' },
] as const;

// 26 days, so the x labels thin out with the width; with gaps, two days missing and one alone between them.
const days = Array.from({ length: 26 }, (_, index) => {
  const rate = 40 + ((index * 37) % 55);

  return { day: `Oct ${index + 6}`, rate, score: Math.min(rate + 12, 100) };
});

const missing = new Set([8, 9, 11]);

const percent = (value: number | null) => (value === null ? '—' : `${value} %`);

export const chartLineStory = defineStory({
  slug: 'chart-line',
  name: 'ChartLine',
  category: 'data',
  about:
    'A line through a value per category inside a chart’s plot, broken where one is missing; ChartPoints make it reachable',
  module: '@jobber-space/components/chart-line',
  imports: 'ChartDot, ChartLine',
  controls,
  render: ({ series: count, gaps, dots, points }) => {
    const series = allSeries.slice(0, Number(count));
    const valueOf = (index: number, key: (typeof allSeries)[number]['key']) =>
      gaps && missing.has(index) ? null : (days[index]?.[key] ?? null);

    return (
      <Chart className="w-full max-w-2xl">
        <ChartHeader>
          <ChartTitle>Trend by day</ChartTitle>
        </ChartHeader>
        <ChartLegend>
          {series.map((line) => (
            <ChartLegendItem key={line.key}>
              <ChartLegendSwatch color={line.paint} />
              {line.label}
            </ChartLegendItem>
          ))}
        </ChartLegend>
        <ChartPlot className="h-56">
          <ChartAxisY>
            {PERCENT_TICKS.map((tick) => (
              <ChartAxisYTick key={tick} value={tick}>
                {tick} %
              </ChartAxisYTick>
            ))}
          </ChartAxisY>
          <ChartPlotArea>
            <ChartGrid>
              {PERCENT_TICKS.map((tick) => (
                <ChartGridLine key={tick} value={tick} />
              ))}
            </ChartGrid>
            {series.map((line) => (
              <ChartLine
                key={line.key}
                values={days.map((_, index) => valueOf(index, line.key))}
                color={line.paint}
              />
            ))}
            {dots &&
              days.flatMap((day, index) =>
                series.map((line) => {
                  const value = valueOf(index, line.key);

                  return value === null ? null : (
                    <ChartDot
                      key={`${day.day}:${line.key}`}
                      index={index}
                      count={days.length}
                      value={value}
                      color={line.paint}
                    />
                  );
                }),
              )}
            {points && (
              <ChartPoints aria-label="Trend by day">
                {days.map((day, index) => (
                  <ChartPoint key={day.day}>
                    <ChartPointTrigger index={index} count={days.length} aria-label={day.day}>
                      {series.map((line) => {
                        const value = valueOf(index, line.key);

                        return value === null ? null : (
                          <ChartPointDot key={line.key} value={value} color={line.paint} />
                        );
                      })}
                    </ChartPointTrigger>
                    <ChartPointTooltip>
                      <ChartTooltipTitle>Date: {day.day}</ChartTooltipTitle>
                      <ChartTooltipList>
                        {series.map((line) => (
                          <ChartTooltipItem key={line.key}>
                            <ChartTooltipSwatch color={line.paint} />
                            <ChartTooltipLabel>{line.label}</ChartTooltipLabel>
                            <ChartTooltipValue>
                              {percent(valueOf(index, line.key))}
                            </ChartTooltipValue>
                          </ChartTooltipItem>
                        ))}
                      </ChartTooltipList>
                    </ChartPointTooltip>
                  </ChartPoint>
                ))}
              </ChartPoints>
            )}
          </ChartPlotArea>
          <ChartAxisX>
            {days.map((day, index) => (
              <ChartAxisXTick key={day.day} index={index} count={days.length}>
                {day.day}
              </ChartAxisXTick>
            ))}
          </ChartAxisX>
        </ChartPlot>
      </Chart>
    );
  },
  code: (values) =>
    `<ChartPlotArea>\n  <ChartGrid>…</ChartGrid>\n  <ChartLine values={[57, 62, ${values.gaps ? 'null' : '48'}, 71, …]} color={chartSeriesColor(0)} />${values.series === '2' ? '\n  <ChartLine values={[69, 74, …]} color="var(--bg-success)" />' : ''}${values.dots ? '\n  {values.map((value, index) =>\n    value === null ? null : (\n      <ChartDot key={index} index={index} count={values.length} value={value} color={chartSeriesColor(0)} />\n    ),\n  )}' : ''}${values.points ? '\n  <ChartPoints aria-label="Trend by day">\n    <ChartPoint>\n      <ChartPointTrigger index={0} count={26} aria-label="Oct 6">\n        <ChartPointDot value={57} color={chartSeriesColor(0)} />\n      </ChartPointTrigger>\n      <ChartPointTooltip>…</ChartPointTooltip>\n    </ChartPoint>\n    …\n  </ChartPoints>' : ''}\n</ChartPlotArea>`,
});
