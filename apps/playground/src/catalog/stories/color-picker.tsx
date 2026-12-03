import { Fragment } from 'react';

import { Button } from '@jobber-space/components/button';
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerAreaCanvas,
  ColorPickerAreaThumb,
  ColorPickerEyeDropper,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  ColorPickerSwatch,
  ColorPickerSwatches,
  ColorPickerSwatchItem,
} from '@jobber-space/components/color-picker';
import { Field, FieldLabel } from '@jobber-space/components/field';
import { Popover, PopoverContent, PopoverTrigger } from '@jobber-space/components/popover';

import { attributes, boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  space: options(['hsv', 'hsl', 'srgb', 'oklch']),
  alpha: boolean(),
  presets: boolean(true),
  popover: boolean(),
  disabled: boolean(),
  readOnly: boolean(),
};

const presets = [
  '#ef4444',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#0ea5e9',
  '#6366f1',
  '#a855f7',
  '#ec4899',
];

/** No gradient draws these spaces' area: a canvas paints it. */
const painted = (space: string) => space === 'srgb' || space === 'oklch';

export const colorPickerStory = defineStory({
  slug: 'color-picker',
  name: 'ColorPicker',
  category: 'inputs',
  about: 'A color dragged across an area and along sliders, typed, or taken from presets',
  module: '@jobber-space/components/color-picker',
  imports:
    'ColorPicker, ColorPickerArea, ColorPickerAreaCanvas, ColorPickerAreaThumb, ColorPickerEyeDropper, ColorPickerInput, ColorPickerSlider, ColorPickerSliderThumb, ColorPickerSwatch, ColorPickerSwatches, ColorPickerSwatchItem',
  controls,
  render: ({ space, alpha, presets: withPresets, popover, disabled, readOnly }) => {
    const parts = (
      <Fragment>
        <ColorPickerArea>
          {painted(space) && <ColorPickerAreaCanvas />}
          <ColorPickerAreaThumb />
        </ColorPickerArea>
        <ColorPickerSlider channel={space === 'srgb' ? 'blue' : 'hue'}>
          <ColorPickerSliderThumb />
        </ColorPickerSlider>
        {alpha && (
          <ColorPickerSlider channel="alpha">
            <ColorPickerSliderThumb />
          </ColorPickerSlider>
        )}
        <div className="flex items-center gap-2">
          <ColorPickerSwatch />
          <ColorPickerInput />
          <ColorPickerEyeDropper />
        </div>
        {withPresets && (
          <ColorPickerSwatches>
            {presets.map((preset) => (
              <ColorPickerSwatchItem key={preset} value={preset} />
            ))}
          </ColorPickerSwatches>
        )}
      </Fragment>
    );

    return (
      <Field className="w-72" disabled={disabled}>
        <FieldLabel>Label color</FieldLabel>
        {/* The space is read once: another one is another picker. */}
        <ColorPicker
          key={space}
          space={space}
          defaultValue="#0ea5e9"
          disabled={disabled}
          readOnly={readOnly}
        >
          {popover ? (
            <Popover>
              <PopoverTrigger
                render={<Button variant="outline" tone="neutral" className="self-start px-2" />}
              >
                <ColorPickerSwatch className="size-5 rounded-sm" />
                Choose a color
              </PopoverTrigger>
              <PopoverContent align="start" className="flex w-72 flex-col gap-3">
                {parts}
              </PopoverContent>
            </Popover>
          ) : (
            parts
          )}
        </ColorPicker>
      </Field>
    );
  },
  code: (values) => {
    const pad = values.popover ? '      ' : '    ';
    const lines = [
      `<ColorPickerArea>${painted(values.space) ? `\n${pad}  <ColorPickerAreaCanvas />` : ''}\n${pad}  <ColorPickerAreaThumb />\n${pad}</ColorPickerArea>`,
      `<ColorPickerSlider channel="${values.space === 'srgb' ? 'blue' : 'hue'}">\n${pad}  <ColorPickerSliderThumb />\n${pad}</ColorPickerSlider>`,
      ...(values.alpha
        ? [
            `<ColorPickerSlider channel="alpha">\n${pad}  <ColorPickerSliderThumb />\n${pad}</ColorPickerSlider>`,
          ]
        : []),
      '<ColorPickerSwatch />',
      '<ColorPickerInput />',
      '<ColorPickerEyeDropper />',
      ...(values.presets
        ? [
            `<ColorPickerSwatches>\n${pad}  {presets.map((preset) => (\n${pad}    <ColorPickerSwatchItem key={preset} value={preset} />\n${pad}  ))}\n${pad}</ColorPickerSwatches>`,
          ]
        : []),
    ];
    const parts = lines.map((line) => `${pad}${line}`).join('\n');
    const inside = values.popover
      ? `    <PopoverTrigger><ColorPickerSwatch /></PopoverTrigger>\n    <PopoverContent>\n${parts}\n    </PopoverContent>`
      : parts;

    return `<Field>\n  <FieldLabel>Label color</FieldLabel>\n  <ColorPicker value={color} onValueChange={setColor}${attributes(controls, values, ['space', 'disabled', 'readOnly'])}>\n${values.popover ? `  <Popover>\n${inside}\n  </Popover>` : inside}\n  </ColorPicker>\n</Field>`;
  },
});
