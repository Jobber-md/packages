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
  ChartPointMark,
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
  valueTicks,
} from '@jobber-space/components/chart';
import { ChartColumn, ChartColumnGroup, ChartColumns } from '@jobber-space/components/chart-column';

import { boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  days: options(['14', '7', '30']),
  series: options(['2', '1', '3']),
  points: boolean(true),
};

const allSeries = [
  { key: 'dialled', label: 'Dialled', paint: chartSeriesColor(0) },
  // "Reached" means something: its role, not a category colour.
  { key: 'reached', label: 'Reached', paint: 'var(--bg-success)' },
  { key: 'callbacks', label: 'Call-backs', paint: chartSeriesColor(1) },
] as const;

type SeriesKey = (typeof allSeries)[number]['key'];

// Invented counts of calls: weekdays busier than weekends, a quiet day with none.
const allDays = Array.from({ length: 30 }, (_, index) => {
  const weekend = index % 7 === 5 || index % 7 === 6;
  const dialled = index === 9 ? 0 : (weekend ? 18 : 64) + ((index * 29) % 37);
  const reached = Math.round(dialled * (0.45 + ((index * 13) % 30) / 100));

  return {
    day: `Nov ${index + 1}`,
    dialled,
    reached,
    callbacks: Math.round(reached * 0.2),
  };
});

const percent = (part: number, whole: number) =>
  whole > 0 ? `${Math.round((part / whole) * 100)} %` : '—';

export const chartColumnStory = defineStory({
  slug: 'chart-column',
  name: 'ChartColumn',
  category: 'data',
  about:
    'Columns by day inside a chart’s plot, several series side by side in each day’s group; ChartPoints make them reachable',
  module: '@jobber-space/components/chart-column',
  imports: 'ChartColumn, ChartColumnGroup, ChartColumns',
  controls,
  render: ({ days: dayCount, series: seriesCount, points }) => {
    const days = allDays.slice(0, Number(dayCount));
    const series = allSeries.slice(0, Number(seriesCount));
    const highest = Math.max(...days.flatMap((day) => series.map((line) => day[line.key])));
    const { max, ticks } = valueTicks(highest, { integer: true });
    const valueOf = (day: (typeof allDays)[number], key: SeriesKey) => day[key];

    return (
      <Chart className="w-full max-w-2xl">
        <ChartHeader>
          <ChartTitle>Calls by day</ChartTitle>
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
            {ticks.map((tick) => (
              <ChartAxisYTick key={tick} value={tick} max={max}>
                {tick}
              </ChartAxisYTick>
            ))}
          </ChartAxisY>
          <ChartPlotArea>
            <ChartGrid>
              {ticks.map((tick) => (
                <ChartGridLine key={tick} value={tick} max={max} />
              ))}
            </ChartGrid>
            <ChartColumns>
              {days.map((day, index) => (
                <ChartColumnGroup key={day.day} index={index} count={days.length}>
                  {series.map((line) => (
                    <ChartColumn
                      key={line.key}
                      value={valueOf(day, line.key)}
                      max={max}
                      color={line.paint}
                    />
                  ))}
                </ChartColumnGroup>
              ))}
            </ChartColumns>
            {points && (
              <ChartPoints aria-label="Calls by day">
                {days.map((day, index) => (
                  <ChartPoint key={day.day}>
                    <ChartPointTrigger
                      index={index}
                      count={days.length}
                      aria-label={day.day}
                      highlight="band"
                    >
                      <ChartPointMark
                        value={Math.max(...series.map((line) => valueOf(day, line.key)))}
                        max={max}
                      />
                    </ChartPointTrigger>
                    <ChartPointTooltip>
                      <ChartTooltipTitle>{day.day}</ChartTooltipTitle>
                      <ChartTooltipList>
                        {series.map((line) => (
                          <ChartTooltipItem key={line.key}>
                            <ChartTooltipSwatch color={line.paint} />
                            <ChartTooltipLabel>{line.label}</ChartTooltipLabel>
                            <ChartTooltipValue>{valueOf(day, line.key)}</ChartTooltipValue>
                          </ChartTooltipItem>
                        ))}
                        {series.length > 1 && (
                          <ChartTooltipItem>
                            <ChartTooltipLabel>Reach</ChartTooltipLabel>
                            <ChartTooltipValue>
                              {percent(day.reached, day.dialled)}
                            </ChartTooltipValue>
                          </ChartTooltipItem>
                        )}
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
    `const { max, ticks } = valueTicks(highest, { integer: true });\n\n<ChartPlotArea>\n  <ChartGrid>{ticks.map((tick) => <ChartGridLine key={tick} value={tick} max={max} />)}</ChartGrid>\n  <ChartColumns>\n    {days.map((day, index) => (\n      <ChartColumnGroup key={day.date} index={index} count={days.length}>\n        <ChartColumn value={day.dialled} max={max} color={chartSeriesColor(0)} />${values.series === '1' ? '' : '\n        <ChartColumn value={day.reached} max={max} color="var(--bg-success)" />'}\n      </ChartColumnGroup>\n    ))}\n  </ChartColumns>${values.points ? '\n  <ChartPoints aria-label="Calls by day">\n    <ChartPoint>\n      <ChartPointTrigger index={0} count={days.length} aria-label="Nov 1" highlight="band">\n        <ChartPointMark value={64} max={max} />\n      </ChartPointTrigger>\n      <ChartPointTooltip>…</ChartPointTooltip>\n    </ChartPoint>\n    …\n  </ChartPoints>' : ''}\n</ChartPlotArea>`,
});
