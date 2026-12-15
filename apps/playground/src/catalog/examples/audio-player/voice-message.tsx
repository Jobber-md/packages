'use client';

import { useState } from 'react';

import { AudioPlayer } from '@jobber-space/components/audio-player';
import {
  Message,
  MessageBubble,
  MessageFooter,
  MessageHeader,
} from '@jobber-space/components/message';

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

    samples[at] = Math.round(Math.sin(2 * Math.PI * 210 * time) * syllables * phrase * 13_000);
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

export default function VoiceMessage() {
  const [recording] = useState(() => inventRecording(9));

  return (
    <ol aria-label="Conversation with Ana Rusu" className="flex w-full max-w-md flex-col gap-1">
      <Message render={<li />}>
        <MessageHeader>Ana Rusu</MessageHeader>
        {/* Bare and compact: the bubble is the card, the player one row inside it. */}
        <MessageBubble className="w-80">
          <AudioPlayer
            src={recording}
            size="compact"
            variant="bare"
            aria-label="Voice message from Ana Rusu"
          />
        </MessageBubble>
        <MessageFooter>10:02</MessageFooter>
      </Message>
    </ol>
  );
}
