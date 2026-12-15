'use client';

import { Chart, ChartDescription, ChartHeader, ChartTitle } from '@jobber-space/components/chart';
import {
  ChartBar,
  ChartBarFill,
  ChartBarHeader,
  ChartBarLabel,
  ChartBarNote,
  ChartBars,
  ChartBarTrack,
  ChartBarValue,
} from '@jobber-space/components/chart-bar';

// Invented answers to a survey of 240 customers; each could pick more than one.
const answers = [
  { answer: 'Fast delivery', count: 182 },
  { answer: 'Prices', count: 151 },
  { answer: 'The range of products', count: 96 },
  { answer: 'Help from the support team when something went wrong', count: 64 },
  { answer: 'Something else', count: 17 },
];

const people = 240;

export default function Usage() {
  return (
    <Chart className="w-full max-w-lg">
      <ChartHeader>
        <ChartTitle>What customers like most</ChartTitle>
        <ChartDescription>{people} answers, more than one each</ChartDescription>
      </ChartHeader>
      <ChartBars>
        {answers.map((row) => {
          const share = Math.round((row.count / people) * 100);

          return (
            <ChartBar key={row.answer}>
              <ChartBarHeader>
                <ChartBarLabel>{row.answer}</ChartBarLabel>
                <ChartBarNote>
                  {row.count} of {people}
                </ChartBarNote>
                <ChartBarValue>{share} %</ChartBarValue>
              </ChartBarHeader>
              <ChartBarTrack>
                <ChartBarFill value={share} />
              </ChartBarTrack>
            </ChartBar>
          );
        })}
      </ChartBars>
    </Chart>
  );
}
