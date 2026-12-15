'use client';

import {
  Chart,
  ChartAxisX,
  ChartAxisXTick,
  ChartAxisY,
  ChartAxisYTick,
  ChartDescription,
  ChartGrid,
  ChartGridLine,
  ChartHeader,
  ChartPlot,
  ChartPlotArea,
  ChartPoint,
  ChartPointDot,
  ChartPoints,
  ChartPointTooltip,
  ChartPointTrigger,
  ChartTitle,
  ChartTooltipDescription,
  ChartTooltipItem,
  ChartTooltipLabel,
  ChartTooltipList,
  ChartTooltipSwatch,
  ChartTooltipTitle,
  ChartTooltipValue,
  chartSeriesColor,
  valueTicks,
} from '@jobber-space/components/chart';
import { ChartDot, ChartLine } from '@jobber-space/components/chart-line';

// Invented median page load by day, in milliseconds, and the days a release went out.
const days = [
  { day: 'Dec 1', load: 820 },
  { day: 'Dec 2', load: 790 },
  { day: 'Dec 3', load: 845, release: 'Release 4.2: new product pages' },
  { day: 'Dec 4', load: 1180 },
  { day: 'Dec 5', load: 1140 },
  { day: 'Dec 6', load: 690, release: 'Release 4.2.1: images resized on upload' },
  { day: 'Dec 7', load: 640 },
  { day: 'Dec 8', load: 655 },
  { day: 'Dec 9', load: 630 },
  { day: 'Dec 10', load: 610 },
];

const color = chartSeriesColor(0);

const { max, ticks } = valueTicks(Math.max(...days.map((row) => row.load)), { integer: true });

export default function OwnChart() {
  return (
    <Chart className="w-full max-w-xl">
      <ChartHeader>
        <ChartTitle>Page load</ChartTitle>
        <ChartDescription>Median by day; a dot marks a release.</ChartDescription>
      </ChartHeader>
      <ChartPlot max={max} count={days.length} className="h-56">
        <ChartAxisY>
          {ticks.map((tick) => (
            <ChartAxisYTick key={tick} value={tick}>
              {tick}
            </ChartAxisYTick>
          ))}
        </ChartAxisY>
        <ChartPlotArea>
          <ChartGrid>
            {ticks.map((tick) => (
              <ChartGridLine key={tick} value={tick} />
            ))}
          </ChartGrid>
          <ChartLine values={days.map((row) => row.load)} color={color} />
          {days.map((row, index) =>
            row.release ? (
              <ChartDot key={row.day} index={index} value={row.load} color={color} />
            ) : null,
          )}
          <ChartPoints aria-label="Page load by day">
            {days.map((row, index) => (
              <ChartPoint key={row.day}>
                <ChartPointTrigger index={index} aria-label={row.day}>
                  <ChartPointDot value={row.load} color={color} />
                </ChartPointTrigger>
                <ChartPointTooltip>
                  <ChartTooltipTitle>{row.day}</ChartTooltipTitle>
                  {row.release ? (
                    <ChartTooltipDescription>{row.release}</ChartTooltipDescription>
                  ) : null}
                  <ChartTooltipList>
                    <ChartTooltipItem>
                      <ChartTooltipSwatch color={color} />
                      <ChartTooltipLabel>Median load</ChartTooltipLabel>
                      <ChartTooltipValue>{row.load} ms</ChartTooltipValue>
                    </ChartTooltipItem>
                  </ChartTooltipList>
                </ChartPointTooltip>
              </ChartPoint>
            ))}
          </ChartPoints>
        </ChartPlotArea>
        <ChartAxisX>
          {days.map((row, index) => (
            <ChartAxisXTick key={row.day} index={index} count={days.length}>
              {row.day}
            </ChartAxisXTick>
          ))}
        </ChartAxisX>
      </ChartPlot>
    </Chart>
  );
}
