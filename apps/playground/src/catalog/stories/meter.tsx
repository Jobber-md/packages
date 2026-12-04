import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from '@jobber-space/components/meter';
import { meterStyles } from '@jobber-space/components/meter/styles';

import { playgroundLocale } from '#/lib/locale';

import { attributes, boolean, options, text, variantsOf } from '../controls';
import { defineStory } from '../story';

const controls = {
  ...variantsOf(meterStyles, ['tone']),
  value: options(['72', '25', '100']),
  label: text('Score'),
  showValue: boolean(true),
};

export const meterStory = defineStory({
  slug: 'meter',
  name: 'Meter',
  category: 'feedback',
  about: 'A measure within a range (a score, a quota), not a task under way',
  module: '@jobber-space/components/meter',
  imports: 'Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue',
  controls,
  render: ({ tone, value, label, showValue }) => (
    <Meter tone={tone} value={Number(value)} locale={playgroundLocale} className="w-72">
      <MeterLabel>{label}</MeterLabel>
      {showValue && <MeterValue />}
      <MeterTrack>
        <MeterIndicator />
      </MeterTrack>
    </Meter>
  ),
  code: (values) =>
    `<Meter value={${values.value}} locale={locale}${attributes(controls, values, ['tone'])}>\n  <MeterLabel>${values.label}</MeterLabel>${values.showValue ? '\n  <MeterValue />' : ''}\n  <MeterTrack>\n    <MeterIndicator />\n  </MeterTrack>\n</Meter>`,
});
