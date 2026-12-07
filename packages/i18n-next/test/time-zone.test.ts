/*
 * A part of a page with a zone of its own (src/time-zone-context.ts): a TimeZoneProvider below
 * the root's gives its subtree its zone, as a string or a promise, and the nearest one wins. And
 * a nested LocaleProvider (src/message-resolvers.ts): the deepest one mounted writes the page's
 * messages, and its unmount gives the way back to the one above it instead of clearing it.
 *
 * Run: pnpm --filter @jobber-space/i18n-next test (part of `pnpm check`).
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { prerender } from 'react-dom/static';

import { m } from '@jobber-space/i18n';

import { addMessageResolver } from '../dist/message-resolvers.js';
import { TimeZoneProvider, useRequestTimeZone } from '../dist/time-zone-context.js';

function Zone() {
  return useRequestTimeZone() ?? 'none';
}

const zone = (timeZone: string | Promise<string>, child: ReturnType<typeof createElement>) =>
  createElement(TimeZoneProvider, { timeZone, children: child });

test('without a provider, no zone: the fallback stands', () => {
  assert.equal(renderToString(createElement(Zone)), 'none');
});

test("a nested provider's zone, as a string, wins in its subtree", () => {
  const page = zone(
    'Europe/Chisinau',
    createElement('p', null, createElement(Zone), zone('Asia/Tokyo', createElement(Zone))),
  );

  assert.equal(renderToString(page), '<p>Europe/Chisinau<!-- -->Asia/Tokyo</p>');
});

test('a nested zone as a promise, waited for', async () => {
  const page = zone(
    Promise.resolve('Europe/Chisinau'),
    createElement('p', null, zone(Promise.resolve('America/New_York'), createElement(Zone))),
  );
  const { prelude } = await prerender(page);
  const html = await new Response(prelude).text();

  assert.match(html, /<p>America\/New_York(<!-- -->)?<\/p>/);
});

test('the deepest LocaleProvider writes the messages; its unmount gives them back to the root', () => {
  const message = m('errors.required' as never);
  const text = () => String(message.error());

  // Effects run children first: the nested provider adds its resolver before the root does.
  const removeNested = addMessageResolver(1, () => 'nested');
  const removeRoot = addMessageResolver(0, () => 'root');

  assert.equal(text(), 'nested');

  removeNested();
  assert.equal(text(), 'root');

  removeRoot();
  assert.equal(text(), 'errors.required');
});
