'use client';

import { useState } from 'react';

import { AudioPlayer } from '@jobber-space/components/audio-player';

/*
 * An invented recording made in the browser, so the example needs no file: a hum that swells
 * like speech and pauses between phrases, as a 16-bit WAV. An app gives its recording's URL.
 */
function inventRecording(seconds: number): Blob {
  const rate = 8000;
  const samples = new Int16Array(rate * seconds);

  for (let at = 0; at < samples.length; at += 1) {
    const time = at / rate;
    const syllables = Math.max(0, Math.sin(time * Math.PI * 3.6));
    const phrase = Math.sin(time * Math.PI * 0.4) > -0.3 ? 1 : 0;

    samples[at] = Math.round(Math.sin(2 * Math.PI * 160 * time) * syllables * phrase * 13_000);
  }

  const header = new DataView(new ArrayBuffer(44));

  // The header's four tags are ASCII, a byte per character.
  const tag = (offset: number, text: string) => {
    for (let index = 0; index < 4; index += 1) {
      header.setUint8(offset + index, text.charCodeAt(index));
    }
  };

  tag(0, 'RIFF');
  header.setUint32(4, 36 + samples.byteLength, true);
  tag(8, 'WAVE');
  tag(12, 'fmt ');
  header.setUint32(16, 16, true);
  header.setUint16(20, 1, true);
  header.setUint16(22, 1, true);
  header.setUint32(24, rate, true);
  header.setUint32(28, rate * 2, true);
  header.setUint16(32, 2, true);
  header.setUint16(34, 16, true);
  tag(36, 'data');
  header.setUint32(40, samples.byteLength, true);

  return new Blob([header, samples], { type: 'audio/wav' });
}

export default function CallRecording() {
  const [recording] = useState(() => inventRecording(24));

  return (
    <div className="flex w-full max-w-lg flex-col gap-2">
      <div className="flex flex-col">
        <span className="text-md font-medium text-neutral">Call with Ana Rusu</span>
        <span className="text-sm text-neutral-muted">Today at 09:30 · Outbound</span>
      </div>
      <AudioPlayer src={recording} aria-label="Call with Ana Rusu" />
    </div>
  );
}
