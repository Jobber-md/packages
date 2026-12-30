'use client';

import { useState } from 'react';

import { AudioPlayer, createAudioPlayerController } from '@jobber-space/components/audio-player';
import type { AudioPlayerVariant } from '@jobber-space/components/audio-player';
import { Message, MessageBubble, MessageHeader } from '@jobber-space/components/message';

/* An invented call's lines: who speaks, from when, and what. */
const lines = [
  {
    start: 0,
    end: 5,
    who: 'Agent',
    text: 'Good morning, this is the clinic calling about your appointment.',
  },
  { start: 6, end: 10, who: 'Ana', text: 'Oh, hello. Is it still on Tuesday?' },
  {
    start: 11,
    end: 17,
    who: 'Agent',
    text: 'Yes, Tuesday at nine. Shall I send the address by email?',
  },
  { start: 18, end: 22, who: 'Ana', text: 'Please do, ana@example.com. Thank you.' },
  { start: 23, end: 26, who: 'Agent', text: 'Done. Have a good day.' },
];

/*
 * A recording made in the browser, so the page needs no file: each line a murmur of tones
 * whose loudness rises and falls like speech, a pause between lines, as a 16-bit WAV.
 */
function invent(): Blob {
  const rate = 8000;
  const seconds = 27;
  const samples = new Int16Array(rate * seconds);

  for (const [index, line] of lines.entries()) {
    const pitch = line.who === 'Agent' ? 140 : 210;

    for (let at = line.start * rate; at < line.end * rate; at += 1) {
      const t = at / rate;
      // Syllables: the loudness swells about four times a second, each line its own rhythm.
      const syllables = Math.max(0, Math.sin(t * Math.PI * (3.6 + index * 0.3)));
      const words = 0.55 + 0.45 * Math.sin(t * Math.PI * 0.9 + index);
      const voice =
        Math.sin(2 * Math.PI * pitch * t) * 0.6 +
        Math.sin(2 * Math.PI * pitch * 2 * t) * 0.3 +
        Math.sin(2 * Math.PI * pitch * 3 * t) * 0.1;

      samples[at] = Math.round(voice * syllables * words * 0.5 * 32_767);
    }
  }

  const header = new DataView(new ArrayBuffer(44));

  // The header's tags (RIFF, WAVE, fmt, data) are ASCII: a byte per character.
  const text = (offset: number, value: string) => {
    for (let i = 0; i < value.length; i++) {
      header.setUint8(offset + i, value.charCodeAt(i));
    }
  };

  text(0, 'RIFF');
  header.setUint32(4, 36 + samples.byteLength, true);
  text(8, 'WAVE');
  text(12, 'fmt ');
  header.setUint32(16, 16, true);
  header.setUint16(20, 1, true);
  header.setUint16(22, 1, true);
  header.setUint32(24, rate, true);
  header.setUint32(28, rate * 2, true);
  header.setUint16(32, 2, true);
  header.setUint16(34, 16, true);
  text(36, 'data');
  header.setUint32(40, samples.byteLength, true);

  return new Blob([header, samples], { type: 'audio/wav' });
}

/*
 * The waveform as a server would hand it over, computed once: 80 bars from 0 to 1. Invented
 * here, a swell per line, so the file isn't read a second time.
 */
const peaks = Array.from({ length: 80 }, (_, bar) => {
  const at = (bar / 80) * 27;
  const line = lines.find((entry) => at >= entry.start && at < entry.end);

  return line ? 0.35 + 0.65 * Math.abs(Math.sin(at * 3.1)) : 0.04;
});

/** A call's recording beside its transcript: a line plays from its time, the one said is ringed. */
export function AudioPlayerDemo({
  waveform,
  skipSeconds,
  compact,
  variant,
}: {
  waveform: 'file' | 'given' | 'none';
  skipSeconds: number;
  compact: boolean;
  variant: AudioPlayerVariant | undefined;
}) {
  const [recording] = useState(invent);
  const [at, setAt] = useState(0);
  const [player] = useState(() => createAudioPlayerController());

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <AudioPlayer
        src={recording}
        controller={player}
        onTimeChange={setAt}
        waveform={waveform === 'given' ? peaks : waveform === 'file'}
        skipSeconds={skipSeconds}
        compact={compact}
        variant={variant}
      />
      <ol aria-label="Transcript" className="flex flex-col gap-1">
        {lines.map((line, index) => {
          const agent = line.who === 'Agent';

          return (
            <Message key={line.start} layout={agent ? undefined : 'end'} render={<li />}>
              {/* As in a messenger: the speaker over the first line of a run. */}
              {lines[index - 1]?.who === line.who ? null : (
                <MessageHeader>{line.who}</MessageHeader>
              )}
              <MessageBubble
                tone={agent ? 'primary' : 'neutral'}
                size="sm"
                current={at >= line.start && at < line.end + 1}
                // A function, so the button visibly gets the bubble's text (and the linter sees it).
                render={(props) => (
                  <button type="button" {...props} onClick={() => player.seekAndPlay(line.start)} />
                )}
              >
                {line.text}
              </MessageBubble>
            </Message>
          );
        })}
      </ol>
    </div>
  );
}
