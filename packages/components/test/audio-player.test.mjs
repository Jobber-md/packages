import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkServer, partAttrs, partState } from '@ui-sdk/core/testing';

import { audioPlayer, formatTime } from '../dist/components/audio-player/audio-player.primitive.js';

test('a time reads as the player shows it', () => {
  assert.equal(formatTime(0), '0:00');
  assert.equal(formatTime(65.4), '1:05');
  assert.equal(formatTime(3725), '1:02:05');
});

test('the speed is its own until it is controlled, each change with why', () => {
  const changes = [];
  const instance = audioPlayer({
    src: 'call.mp3',
    defaultSpeed: 1.5,
    onSpeedChange: (speed, details) => changes.push({ speed, reason: details.reason }),
  });

  try {
    assert.equal(partState(instance.part('root', {})).speed, 1.5);

    instance.api.setSpeed(2, { reason: 'item-press' });

    assert.equal(partState(instance.part('root', {})).speed, 2);
    assert.deepEqual(changes, [{ speed: 2, reason: 'item-press' }]);
  } finally {
    instance.destroy();
  }

  const controlled = audioPlayer({ src: 'call.mp3', speed: 1, onSpeedChange: () => {} });

  try {
    controlled.api.setSpeed(2);

    // The owner didn't take it: the speed stays.
    assert.equal(partState(controlled.part('root', {})).speed, 1);
  } finally {
    controlled.destroy();
  }
});

test('the volume stays between 0 and 1, and setting it unmutes', () => {
  const instance = audioPlayer({ src: 'call.mp3' });
  const controller = instance.api;

  try {
    controller.setMuted(true);
    controller.setVolume(1.4);

    const view = partState(instance.part('root', {}));

    assert.equal(view.volume, 1);
    assert.equal(view.muted, false);
  } finally {
    instance.destroy();
  }
});

test('play is named by what a press does and stays a button', () => {
  const instance = audioPlayer({ src: 'call.mp3' });

  try {
    const play = instance.part('play', {});

    assert.equal(partAttrs(play).type, 'button');
    assert.equal(partState(play).playing, false);
  } finally {
    instance.destroy();
  }
});

test('it renders on the server without the browser', () => {
  const html = checkServer(
    audioPlayer,
    { src: 'call.mp3' },
    '<root><audio as="audio"></audio><play as="button">Play</play><skip as="button" by="10">Forward</skip></root>',
  );

  assert.match(html, /preload="metadata"/);
  assert.match(html, /src="call.mp3"/);
});
