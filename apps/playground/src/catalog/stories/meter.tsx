import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from '@jobber-space/components/meter';

import { playgroundLocale } from '#/lib/locale';

import { boolean, options, text } from '../controls';
import { defineStory } from '../story';

const controls = {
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
  matrix: ['value'],
  render: ({ value, label, showValue }) => (
    <Meter value={Number(value)} locale={playgroundLocale} className="w-72">
      <MeterLabel>{label}</MeterLabel>
      {showValue && <MeterValue />}
      <MeterTrack>
        <MeterIndicator />
      </MeterTrack>
    </Meter>
  ),
  code: (values) =>
    `<Meter value={${values.value}} locale={locale}>\n  <MeterLabel>${values.label}</MeterLabel>${values.showValue ? '\n  <MeterValue />' : ''}\n  <MeterTrack>\n    <MeterIndicator />\n  </MeterTrack>\n</Meter>`,
});
