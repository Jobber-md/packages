import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { ActionBar, ActionBarClear } from '../dist/components/action-bar/action-bar.js';
import { AlertClose } from '../dist/components/alert/alert-close.js';
import { AudioPlayer } from '../dist/components/audio-player/audio-player.js';
import { ButtonPart } from '../dist/components/button/button-part.js';
import {
  ColorPicker,
  ColorPickerEyeDropper,
} from '../dist/components/color-picker/color-picker.js';

/*
 * A button a part draws for itself is dressed by its own slot: nothing of a look is written on it,
 * so an app whose variants have other names finds none of the kit's there.
 */

const render = (part, props, ...children) => renderToStaticMarkup(h(part, props, ...children));

/** The opening tag of the button under `slot`. */
function buttonOf(html, slot) {
  const [tag] = html.match(new RegExp(`<button[^>]*data-slot="${slot}"[^>]*>`)) ?? [];

  assert.ok(tag, `${slot} is in ${html.slice(0, 200)}`);

  return tag;
}

function assertPlain(html, slots) {
  for (const slot of slots) {
    const tag = buttonOf(html, slot);

    assert.match(tag, /type="button"/, slot);
    assert.doesNotMatch(tag, /data-(variant|tone|size|rounded)=| class=/, slot);
  }

  assert.doesNotMatch(html, /data-slot="button"/);
  assert.doesNotMatch(html, /lucide/);
}

test('the buttons a part draws carry their slot and no look', () => {
  assertPlain(
    render(
      ActionBar,
      { open: true, 'aria-label': '3 chosen' },
      h(ActionBarClear, { 'aria-label': 'Clear the selection' }),
    ),
    ['action-bar-clear'],
  );
  assertPlain(render(AlertClose, {}), ['alert-close']);
  assertPlain(render(AudioPlayer, { src: '/call.mp3' }), [
    'audio-player-mute',
    'audio-player-play',
    'audio-player-skip',
    'audio-player-speed',
  ]);
  assertPlain(render(ColorPicker, {}, h(ColorPickerEyeDropper)), ['color-picker-eye-dropper']);
});

test('an icon of one’s own takes the place of the part’s', () => {
  const html = render(AlertClose, {}, h('b', null, 'x'));

  assert.match(html, /<b>x<\/b>/);
  assert.doesNotMatch(html, /alert-close-icon/);
});

test('a button of another part waits as a Button does, under its own slot', () => {
  const html = render(ButtonPart, { slot: 'tour-next', loading: true }, 'Next');

  assert.match(html, /data-slot="tour-next"/);
  assert.match(html, /aria-busy="true"/);
  assert.match(html, /data-pending=""/);
  assert.match(html, /data-slot="spinner"/);
});

test('AudioPlayer: its look and its layout on the root only when given', () => {
  const [root] = render(AudioPlayer, { src: '/call.mp3' }).match(/<div[^>]*>/);

  assert.match(root, /data-slot="audio-player"/);
  assert.doesNotMatch(root, /data-(variant|size)=/);
  assert.match(
    render(AudioPlayer, { src: '/call.mp3', size: 'compact', variant: 'bare' }),
    /data-size="compact"/,
  );
});
