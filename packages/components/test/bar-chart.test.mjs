import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { BarChart } from '../dist/components/chart-bar/index.js';
import { scaleOf, stackOf } from '../dist/components/chart/chart-data.js';
import { LocaleProvider } from '../dist/locale/index.js';

const reasons = [
  { reason: 'Asked to call back later, at a time of their own choosing', calls: 42, lost: 7 },
  { reason: 'No answer', calls: 18, lost: -3 },
  { reason: 'Wrong number', calls: 5, lost: null },
];

const series = {
  calls: { label: 'Calls', color: 'var(--chart-1)' },
  lost: { label: 'Lost', color: 'var(--chart-2)' },
};

const render = (props, locale) => {
  const chart = createElement(BarChart, {
    data: reasons,
    x: 'reason',
    series,
    label: 'Calls by reason',
    ...props,
  });

  return renderToStaticMarkup(locale ? createElement(LocaleProvider, { locale }, chart) : chart);
};

test('stacked, the values of a sign stack from the zero line, a missing one takes no room', () => {
  assert.deepEqual(stackOf({ a: 3, b: -2, c: 4, d: -1, e: null }, ['a', 'b', 'c', 'd', 'e']), [
    { key: 'a', value: 3, from: 0 },
    { key: 'b', value: -2, from: 0 },
    { key: 'c', value: 4, from: 3 },
    { key: 'd', value: -1, from: -2 },
    { key: 'e', value: 0, from: 7 },
  ]);
});

test("stacked, the axis reaches a row's sum, over 0 and under it", () => {
  const data = [
    { a: 30, b: 25 },
    { a: 10, b: -12 },
  ];
  const ab = { a: series.calls, b: series.lost };

  assert.deepEqual(scaleOf({ data, series: ab, integer: true }), {
    max: 30,
    min: -20,
    ticks: [-20, -10, 0, 10, 20, 30],
  });
  assert.deepEqual(scaleOf({ data, series: ab, integer: true, stacked: true }), {
    max: 60,
    min: -20,
    ticks: [-20, 0, 20, 40, 60],
  });
});

test('a horizontal plot: the categories down the y axis, whole, the values along x', () => {
  const html = render({});

  assert.match(html, /data-slot="chart-plot" data-orientation="horizontal"/);
  // The y axis has the categories, the whole name: CSS cuts it, the tooltip has it too.
  assert.match(
    html,
    /data-slot="chart-axis-y"[^>]*><span data-slot="chart-axis-y-tick"[^>]*style="--ui-chart-i:0;top:[^"]+">Asked to call back later, at a time of their own choosing</,
  );
  assert.match(
    html,
    /data-slot="chart-axis-x-tick"[^>]*style="--ui-chart-v:40;inset-inline-start:/,
  );
  // A row per category a person reaches, named by it, ↑ ↓ between them.
  assert.match(
    html,
    /role="toolbar"[^>]*aria-orientation="vertical"|aria-orientation="vertical"[^>]*role="toolbar"/,
  );
  assert.equal(html.match(/aria-label="No answer"/g)?.length, 1);
  // One tab stop for all of them, the first row at the start.
  assert.equal(html.match(/data-slot="chart-point" tabindex="0"/g)?.length, 1);
  assert.ok(html.indexOf('tabindex="0"') < html.indexOf('tabindex="-1"'));
  // A missing value reads as one.
  assert.match(html, /<dd[^>]*>—<\/dd>/);
});

test('the plot is as tall as its rows, unless given', () => {
  assert.match(render({}), /--ui-chart-height:calc\(50 \* 0\.25rem\)/);
  assert.match(render({ stacked: true }), /--ui-chart-height:calc\(35 \* 0\.25rem\)/);
  assert.match(
    render({ plotClassName: 'h-80' }),
    /data-slot="chart-plot"[^>]*class="[^"]*\bh-80\b/,
  );
});

test('stacked, each bar starts where the one of its sign before it ends', () => {
  const html = render({ stacked: true });

  assert.match(html, /data-slot="chart-column-group" data-stacked=""/);
  assert.match(html, /--ui-chart-v:49;--ui-chart-from:42;/);
});

test("the numbers are the LocaleProvider's, or the chart's own format", () => {
  const data = [{ reason: 'Callback', calls: 1234.5 }];
  const one = { calls: series.calls };

  assert.match(render({ data, series: one }, 'de'), /1\.234,5/);
  assert.match(render({ data, series: one, locale: 'en' }, 'de'), /1,234\.5/);
  assert.match(
    render({ data, series: one, format: (value) => `${value} calls` }, 'de'),
    /1234\.5 calls/,
  );
});
