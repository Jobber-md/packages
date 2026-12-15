'use client';

import {
  Chart,
  ChartAxisX,
  ChartAxisXTick,
  ChartAxisY,
  ChartAxisYTick,
  ChartGrid,
  ChartGridLine,
  ChartHeader,
  ChartPlot,
  ChartPlotArea,
  ChartPoint,
  ChartPointMark,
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
import { ChartColumn, ChartColumnGroup, ChartColumns } from '@jobber-space/components/chart-column';

// Invented new customers by month; December isn't over yet.
const months = [
  { month: 'Jul', customers: 132 },
  { month: 'Aug', customers: 118 },
  { month: 'Sep', customers: 164 },
  { month: 'Oct', customers: 171 },
  { month: 'Nov', customers: 189 },
  { month: 'Dec', customers: 74 },
];

const current = months.length - 1;

const { max, ticks } = valueTicks(Math.max(...months.map((row) => row.customers)), {
  integer: true,
});

// The month still running is faded, so it isn't read as a fall.
const colorOf = (index: number) =>
  index === current
    ? `color-mix(in oklab, ${chartSeriesColor(0)} 40%, transparent)`
    : chartSeriesColor(0);

export default function OwnChart() {
  return (
    <Chart className="w-full max-w-xl">
      <ChartHeader>
        <ChartTitle>New customers by month</ChartTitle>
      </ChartHeader>
      <ChartPlot max={max} count={months.length} className="h-56">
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
          <ChartColumns>
            {months.map((row, index) => (
              <ChartColumnGroup key={row.month} index={index}>
                <ChartColumn value={row.customers} color={colorOf(index)} />
              </ChartColumnGroup>
            ))}
          </ChartColumns>
          <ChartPoints aria-label="New customers by month">
            {months.map((row, index) => (
              <ChartPoint key={row.month}>
                <ChartPointTrigger index={index} aria-label={row.month} highlight="band">
                  <ChartPointMark value={row.customers} />
                </ChartPointTrigger>
                <ChartPointTooltip>
                  <ChartTooltipTitle>{row.month}</ChartTooltipTitle>
                  {index === current ? (
                    <ChartTooltipDescription>So far: the month isn’t over.</ChartTooltipDescription>
                  ) : null}
                  <ChartTooltipList>
                    <ChartTooltipItem>
                      <ChartTooltipSwatch color={colorOf(index)} />
                      <ChartTooltipLabel>New customers</ChartTooltipLabel>
                      <ChartTooltipValue>{row.customers}</ChartTooltipValue>
                    </ChartTooltipItem>
                  </ChartTooltipList>
                </ChartPointTooltip>
              </ChartPoint>
            ))}
          </ChartPoints>
        </ChartPlotArea>
        <ChartAxisX>
          {months.map((row, index) => (
            <ChartAxisXTick key={row.month} index={index} count={months.length}>
              {row.month}
            </ChartAxisXTick>
          ))}
        </ChartAxisX>
      </ChartPlot>
    </Chart>
  );
}
