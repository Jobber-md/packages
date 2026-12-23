import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkServer, partAttrs, partPresent, partState } from '@ui-sdk/core/testing';
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';

import { ImageViewer, ImageViewerTrigger } from '../dist/components/image-viewer/image-viewer.js';
import { imageViewer } from '../dist/components/image-viewer/image-viewer.primitive.js';

const images = [
  { src: '/harbour.jpg', caption: 'The harbour at dawn' },
  { src: '/market.jpg' },
  { src: '/bridge.jpg' },
];

/* A viewer with its steps kept: each index, with why it changed. */
function open(options = {}) {
  const changes = [];
  const viewer = imageViewer({
    images,
    ...options,
    onIndexChange: (index, details) => changes.push({ index, reason: details.reason }),
  });

  return { viewer, changes, index: () => partState(viewer.part('root', {})).index };
}

test('it opens on the thumbnail pressed, kept within the images', () => {
  const { viewer, index } = open({ defaultIndex: 2 });

  try {
    assert.equal(index(), 2);
  } finally {
    viewer.destroy();
  }

  const beyond = open({ defaultIndex: 9 });

  try {
    assert.equal(beyond.index(), 2);
  } finally {
    beyond.viewer.destroy();
  }
});

test('the steps stop at either end, the arrows disabled there', () => {
  const { viewer, changes, index } = open();

  try {
    assert.equal(viewer.api.previous(), false);
    assert.equal(partAttrs(viewer.part('previous', {}))['aria-disabled'], 'true');
    assert.equal(viewer.api.next(), true);
    assert.equal(viewer.api.last(), true);
    assert.equal(index(), 2);
    assert.equal(viewer.api.next(), false);
    assert.equal(partAttrs(viewer.part('next', {}))['aria-disabled'], 'true');
    assert.equal(viewer.api.first({ reason: 'keyboard' }), true);
    assert.deepEqual(changes, [
      { index: 1, reason: 'imperative' },
      { index: 2, reason: 'imperative' },
      { index: 0, reason: 'keyboard' },
    ]);
  } finally {
    viewer.destroy();
  }
});

test('with loop, next on the last goes to the first, and back', () => {
  const { viewer, index } = open({ loop: true, defaultIndex: 2 });

  try {
    assert.equal(viewer.api.next(), true);
    assert.equal(index(), 0);
    assert.equal(viewer.api.previous(), true);
    assert.equal(index(), 2);
    assert.equal(partAttrs(viewer.part('previous', {}))['aria-disabled'], undefined);
  } finally {
    viewer.destroy();
  }
});

test('a step says where the image comes from', () => {
  const { viewer } = open({ defaultIndex: 1 });

  try {
    assert.equal(partAttrs(viewer.part('image', {}))['data-direction'], undefined);
    viewer.api.show(0);
    assert.equal(partAttrs(viewer.part('image', {}))['data-direction'], 'previous');
    viewer.api.show(2);
    assert.equal(partAttrs(viewer.part('image', {}))['data-direction'], 'next');
  } finally {
    viewer.destroy();
  }
});

test('show takes an index within the images, and nothing else', () => {
  const { viewer, index } = open();

  try {
    assert.equal(viewer.api.show(Number.NaN), false);
    assert.equal(viewer.api.show(0), false);
    assert.equal(viewer.api.show(7), true);
    assert.equal(index(), 2);
  } finally {
    viewer.destroy();
  }
});

test('one image has no arrows or counter; no zoom with maxZoom 1', () => {
  const single = imageViewer({ images: images.slice(0, 1), maxZoom: 1 });

  try {
    assert.equal(partPresent(single.part('previous', {})), false);
    assert.equal(partPresent(single.part('next', {})), false);
    assert.equal(partState(single.part('counter', {})).count, 1);
    assert.equal(partPresent(single.part('zoomIn', {})), false);
  } finally {
    single.destroy();
  }
});

test('the caption is there only for an image that has one', () => {
  const { viewer } = open();

  try {
    assert.equal(partPresent(viewer.part('caption', {})), true);
    viewer.api.next();
    assert.equal(partPresent(viewer.part('caption', {})), false);
  } finally {
    viewer.destroy();
  }
});

test('zoom out rests until it is zoomed in', () => {
  const { viewer } = open();

  try {
    assert.equal(partAttrs(viewer.part('zoomOut', {}))['aria-disabled'], 'true');
    assert.equal(partAttrs(viewer.part('zoomIn', {}))['aria-disabled'], undefined);
    assert.equal(partAttrs(viewer.part('root', {})).role, 'group');
  } finally {
    viewer.destroy();
  }
});

test('it renders on the server without the browser', () => {
  const html = checkServer(
    imageViewer,
    { images, defaultIndex: 1 },
    '<root as="div"><world as="div"><image as="img"></image></world></root><previous as="button"></previous><next as="button"></next><counter as="p"></counter>',
  );

  assert.match(html, /role="group"/);
  assert.match(html, /aria-live="polite"/);
});

/*
 * ui-sdk names the first trigger alone, and takes another for the first when React pauses while it
 * hydrates them. With an id of its own on each, there is nothing to differ from the server's page.
 */
test('every thumbnail has an id of its own, or the one it is given', () => {
  const html = renderToString(
    h(
      ImageViewer,
      { images },
      h(ImageViewerTrigger, { index: 0 }),
      h(ImageViewerTrigger, { index: 1 }),
      h(ImageViewerTrigger, { index: 2, id: 'bridge' }),
    ),
  );

  const ids = (html.match(/<button[^>]*>/g) ?? []).map((tag) => tag.match(/ id="([^"]+)"/)?.[1]);

  assert.equal(ids.length, 3);
  assert.equal(new Set(ids).size, 3);
  assert.ok(ids.every((id) => id && !id.endsWith('-trigger')));
  assert.equal(ids[2], 'bridge');
});
