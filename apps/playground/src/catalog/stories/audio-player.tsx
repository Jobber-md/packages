import { audioPlayerVariants } from '@jobber-space/components/audio-player';

import { attributes, options } from '../controls';
import { AudioPlayerDemo } from '../demos/audio-player-demo';
import { defineStory } from '../story';

const controls = {
  size: options(audioPlayerVariants.size, 'full'),
  appearance: options(audioPlayerVariants.appearance, 'card'),
  waveform: options(['file', 'given', 'none']),
  skipSeconds: options(['10', '5', '15']),
};

export const audioPlayerStory = defineStory({
  slug: 'audio-player',
  name: 'AudioPlayer',
  category: 'display',
  about:
    "A recording's player: a waveform to seek over, play, skips, the time, the speed and the volume",
  module: '@jobber-space/components/audio-player',
  imports: 'AudioPlayer, createAudioPlayerController',
  controls,
  render: ({ size, appearance, waveform, skipSeconds }) => (
    <AudioPlayerDemo
      size={size}
      appearance={appearance}
      waveform={waveform}
      skipSeconds={Number(skipSeconds)}
    />
  ),
  code: (values) =>
    `const [player] = useState(() => createAudioPlayerController());\n\n<AudioPlayer src={recording} controller={player} onTimeChange={setAt}${attributes(controls, values, ['size', 'appearance'])}${values.waveform === 'given' ? ' waveform={peaks}' : values.waveform === 'none' ? ' waveform={false}' : ''}${values.skipSeconds === '10' ? '' : ` skipSeconds={${values.skipSeconds}}`} />\n<button onClick={() => player.seekAndPlay(line.start)}>…</button>`,
});
