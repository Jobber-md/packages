import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { createEmailComponents, defaultEmailTheme, element } from '../dist/index.js';
import { previewPage } from '../dist/preview.js';

const parts = createEmailComponents();
const attack = `"><img src=x onerror=alert(1)><script>'&`;
const escaped = '&quot;&gt;&lt;img src=x onerror=alert(1)&gt;&lt;script&gt;&#x27;&amp;';

test('text is escaped in every part that takes it', () => {
  const href = 'https://example.com/';
  const samples = [
    parts.heading(attack),
    parts.text(attack),
    parts.mutedText(attack),
    parts.code(attack),
    parts.card(attack),
    parts.footer(attack),
    parts.preheader(attack),
    parts.button({ href }, attack),
    parts.linkFallback({ href }, attack),
    parts.logo({ logo: { url: href, width: 1, height: 1 }, alt: attack }),
    parts.layout({ lang: 'en', title: attack }, []),
    parts.layout({ lang: attack, title: '' }, []),
    parts.layout({ lang: 'en', title: '' }, [attack]),
  ];

  for (const sample of samples) {
    assert.ok(String(sample).includes(escaped), String(sample).slice(0, 200));
    assert.ok(!String(sample).includes('<script'));
    assert.ok(!String(sample).includes('<img src=x'));
  }
});

test('an address in an attribute is escaped', () => {
  const html = String(parts.button({ href: 'https://example.com/?a="><b>&c' }, 'Open'));

  assert.ok(html.includes('href="https://example.com/?a=&quot;&gt;&lt;b&gt;&amp;c"'));
});

test('a link leads only to a safe address', () => {
  const refused = [
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    ' javascript:alert(1)',
    '\tjavascript:alert(1)',
    'java\nscript:alert(1)',
    '\u0000javascript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'vbscript:x',
    'file:///etc/passwd',
    '//example.com',
    '/path',
    '',
  ];

  for (const href of refused) {
    assert.throws(() => parts.button({ href }, 'Open'), TypeError, href);
    assert.throws(() => parts.linkFallback({ href }, 'Open'), TypeError, href);
    assert.throws(() => element('a', { HREF: href }, 'Open'), TypeError, href);
  }

  for (const href of ['http://a.example', 'HTTPS://a.example', 'mailto:a@example.com', 'tel:+1']) {
    assert.ok(String(element('a', { href }, 'x')).includes(href));
  }
});

test('an image has only a safe address', () => {
  const size = { width: 10, height: 10 };

  for (const url of ['javascript:alert(1)', 'data:text/html,x', '/logo.png', '']) {
    assert.throws(() => parts.logo({ logo: { url, ...size }, alt: '' }), TypeError, url);
  }

  for (const url of ['https://a.example/l.png', 'cid:logo', 'data:image/png;base64,AA==']) {
    assert.ok(String(parts.logo({ logo: { url, ...size }, alt: '' })).includes(url));
  }
});

test('only element makes HTML', () => {
  const made = element('b', {}, 'x');
  const Html = made.constructor;

  assert.throws(() => new Html('<script>'), TypeError);
  assert.throws(() => new Html('<script>', Symbol('trusted')), TypeError);
  assert.throws(() => parts.text({ toString: () => '<script>' }), TypeError);
  assert.throws(() => parts.text(JSON.parse('{"value":"<script>"}')), TypeError);
  assert.throws(() => parts.text(Object.create(Html.prototype)), TypeError);
});

test('scripts, frames, handlers and odd names are refused', () => {
  for (const tag of ['script', 'SCRIPT', 'style', 'iframe', 'object', 'embed', 'p onclick', 'p>']) {
    assert.throws(() => element(tag), TypeError, tag);
  }

  for (const name of ['onclick', 'ONLOAD', 'srcdoc', 'a b', 'a"', 'a>']) {
    assert.throws(() => element('p', { [name]: 'x' }), TypeError, name);
  }

  assert.throws(() => element('p', { style: { 'color:red;x': '1' } }), TypeError);
  assert.ok(String(element('p', { constructor: 'x' })).includes('constructor="x"'));
});

test('nothing is written for null, undefined and false, and 0 is a number', () => {
  assert.equal(String(element('p', {}, [null, undefined, false, 0, ['a', ['b']]])), '<p>0ab</p>');
  assert.equal(String(element('p', { title: undefined })), '<p></p>');
  assert.equal(String(element('br')), '<br/>');
});

test('the theme: what is set, and the defaults for the rest', () => {
  const { colors } = defaultEmailTheme;
  const teal = createEmailComponents({ colors: { primary: '#0f766e', onPrimary: undefined } });
  const html = String(teal.button({ href: 'https://example.com' }, 'Open'));

  assert.ok(html.includes('background-color:#0f766e'));
  assert.ok(html.includes(`color:${colors.onPrimary}`));
  assert.ok(String(parts.button({ href: 'https://example.com' }, 'x')).includes(colors.primary));
});

test('the theme’s font is on the letter and its card, for a part of the project’s own', () => {
  const { card, layout } = createEmailComponents({ fontFamily: 'Georgia, serif' });
  const own = element('table', {}, element('tbody', {}, []));

  assert.match(String(card(own)), /^<tr><td style="[^"]*font-family:Georgia, serif[^"]*"><table>/);
  assert.match(
    layout({ lang: 'en', title: '' }, []),
    /<td align="center" style="[^"]*font-family:Georgia, serif"/,
  );
});

test('a preview page escapes the letters it shows', () => {
  const email = { subject: attack, html: attack, text: attack };
  const page = previewPage([{ name: attack, variants: [{ name: attack, email }] }], {
    title: attack,
    links: [{ name: attack, href: attack }],
  });

  assert.ok(!page.includes('<script'));
  assert.ok(!page.includes('<img src=x'));
});

test('React Email’s notice is in the compiled files', () => {
  for (const file of ['components/button.js', 'layouts/preheader.js']) {
    const source = readFileSync(new URL(`../dist/${file}`, import.meta.url), 'utf8');

    assert.ok(source.includes('Plus Five Five, Inc'), file);
  }
});

test('a project can export its parts: their type names no part’s own file', () => {
  const types = readFileSync(
    new URL('../dist/create-email-components.d.ts', import.meta.url),
    'utf8',
  );

  assert.ok(!types.includes('typeof '), types);
});
