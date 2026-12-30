import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { Alert, AlertTitle } from '../dist/components/alert/alert.js';
import { Badge } from '../dist/components/badge/badge.js';
import { Card } from '../dist/components/card/card.js';
import { Field, FieldLabel } from '../dist/components/field/field.js';
import { IconTile } from '../dist/components/icon-tile/icon-tile.js';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '../dist/components/input-group/input-group.js';
import { Input } from '../dist/components/input/input.js';
import { NumberInput } from '../dist/components/number-input/number-input.js';
import { OTPInput } from '../dist/components/otp-input/otp-input.js';
import { PasswordInput } from '../dist/components/password-input/password-input.js';
import { Status, StatusIndicator } from '../dist/components/status/status.js';
import { Textarea } from '../dist/components/textarea/textarea.js';

/*
 * These components' looks are CSS keyed on the element's attributes (badge.css, alert.css …): the
 * variant, tone and size reach it, defaults too, and a className is the app's alone.
 */

const render = (type, props, ...children) => renderToStaticMarkup(h(type, props, ...children));

test('Badge: given nothing it writes its slot alone, no class of the kit', () => {
  assert.equal(render(Badge, {}, '3'), '<span data-slot="badge">3</span>');
});

test('Badge and Card: their own variant or none, never the one of the part around', () => {
  assert.doesNotMatch(render(Badge, { 'data-variant': 'ghost' }, '3'), /data-variant/);
  assert.doesNotMatch(render(Card, { 'data-variant': 'ghost', 'data-size': 'sm' }), /ghost|sm/);
});

test('Badge: `appearance` no longer sets its variant', () => {
  assert.match(render(Badge, { variant: 'solid' }, '3'), / data-variant="solid"/);
  assert.doesNotMatch(render(Badge, { appearance: 'solid' }, '3'), /data-variant/);
});

test('Badge: a link through `render` keeps its slot and its className as it is', () => {
  const html = render(
    Badge,
    { render: h('a', { href: '/inbox' }), className: 'ms-2', tone: 'brand' },
    '3',
  );

  assert.match(html, /^<a /);
  assert.match(html, / class="ms-2"/);
  assert.match(html, / data-tone="brand"/);
  assert.match(html, / data-slot="badge"/);
});

test('Alert: its tone on the root; its parts by slot alone', () => {
  const html = render(Alert, { tone: 'info', className: 'mt-4' }, h(AlertTitle, null, 'Saved'));

  assert.equal(
    html,
    '<div data-slot="alert" data-tone="info" class="mt-4"><p data-slot="alert-title">Saved</p></div>',
  );
});

test('IconTile: each axis it is given, and nothing for one it is not', () => {
  assert.equal(render(IconTile, {}), '<span data-slot="icon-tile"></span>');
  assert.equal(
    render(IconTile, { variant: 'soft', tone: 'info', size: 'lg' }),
    '<span data-variant="soft" data-tone="info" data-size="lg" data-slot="icon-tile"></span>',
  );
});

test('Status: a layout only when given; the indicator writes its own look', () => {
  const html = render(Status, { tone: 'success' }, h(StatusIndicator), 'Published');

  assert.match(html, /^<span data-tone="success" data-slot="status">/);
  assert.match(html, /<span aria-hidden="true" data-slot="status-indicator"><\/span>Published/);
  assert.match(render(Status, { layout: 'wrap' }, 'x'), / data-layout="wrap"/);
});

test('Input: no size of its own, the one given and the className on the element as they are', () => {
  assert.doesNotMatch(render(Input, {}), / data-size=/);

  const html = render(Input, { size: 'lg', className: 'w-60' });

  assert.match(html, / class="w-60"/);
  assert.match(html, / data-size="lg"/);
  assert.match(html, / data-slot="input"/);
});

test('Textarea: its slot, and no class of the kit', () => {
  assert.doesNotMatch(render(Textarea, {}), / class=/);
  assert.match(render(Textarea, {}), / data-slot="textarea"/);
});

test("InputGroup: its look on the root; the input's slot is its own, not Input's", () => {
  const html = render(
    InputGroup,
    { variant: 'brand', size: 'lg' },
    h(InputGroupAddon, null, '@'),
    h(InputGroupInput, { className: 'text-end' }),
    h(InputGroupButton, { 'aria-label': 'Clear' }),
  );

  assert.match(html, /^<div data-variant="brand" data-size="lg" data-slot="input-group">/);
  assert.match(html, /<input class="text-end" data-slot="input-group-input"\/>/);
  assert.match(html, /<button data-slot="input-group-button" type="button" aria-label="Clear">/);
  assert.doesNotMatch(render(InputGroup, {}), / data-variant=| data-size=/);
});

test("InputGroupInput in a Field keeps the Field's wiring with its own slot", () => {
  const html = render(
    Field,
    { invalid: true },
    h(FieldLabel, null, 'Search'),
    h(InputGroup, null, h(InputGroupInput)),
  );

  assert.match(
    html,
    /<input data-slot="input-group-input" id="[^"]+-control" aria-labelledby="[^"]+-label"[^>]* aria-invalid="true"/,
  );
});

test("NumberInput: no size of its own, the one given on the group, and no class of the kit's", () => {
  const html = render(NumberInput, { size: 'sm' });

  assert.match(html, /<div data-size="sm" data-slot="number-input-group"/);
  assert.match(html, /<span data-slot="number-input-increment-icon"/);
  assert.doesNotMatch(html, / class=/);
  assert.doesNotMatch(render(NumberInput, {}), / data-size=/);
});

test("PasswordInput: its size on the root, its className as it is, no class of the kit's inside", () => {
  const html = render(PasswordInput, { size: 'lg', className: 'w-60' });

  assert.match(html, /^<div class="w-60" data-size="lg" data-slot="password-input">/);
  assert.equal(html.match(/ class=/g).length, 1, 'the root only');
});

test("OTPInput: its slots with no class of the kit's", () => {
  const html = render(OTPInput, { maxLength: 4, groups: [2, 2] });

  assert.equal(html.match(/data-slot="otp-input-slot"/g).length, 4);
  assert.match(html, /data-slot="otp-input-separator"/);
  assert.doesNotMatch(html.replace(/<svg[^>]*>/g, ''), / class=/);
});

/*
 * The axes that aren't a look (`sidebarVariants`) are read by server code, the playground's catalog
 * among it: from a 'use client' module a server gets only a reference, not the lists.
 */
test("every `<name>Variants` lives in a module that isn't a client one", async () => {
  const { readdirSync, readFileSync } = await import('node:fs');
  const root = new URL('../dist/components/', import.meta.url).pathname;
  const found = [];

  for (const component of readdirSync(root)) {
    for (const file of readdirSync(`${root}${component}`)) {
      if (!file.endsWith('.js')) {
        continue;
      }

      const source = readFileSync(`${root}${component}/${file}`, 'utf8');

      if (/^export const \w+Variants = /m.test(source)) {
        found.push(file);
        assert.doesNotMatch(source, /^['"]use client['"]/, `${component}/${file}`);
      }
    }
  }

  assert.deepEqual(found.toSorted(), [
    'diagram-variants.js',
    'scroll-fade-variants.js',
    'separator-variants.js',
    'sidebar-variants.js',
  ]);
});
