'use client';

import { PaletteIcon } from 'lucide-react';
import Link from 'next/link';
import { useState, useSyncExternalStore } from 'react';

import { Button } from '@jobber-space/components/button';
import {
  ColorPicker,
  ColorPickerArea,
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
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverFooter,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@jobber-space/components/popover';
import { TextLink } from '@jobber-space/components/text-link';
import { defaultSeeds } from '@jobber-space/components/theme';
import { Toggle } from '@jobber-space/components/toggle';
import { ToggleGroup } from '@jobber-space/components/toggle-group';
import { Tooltip, TooltipContent, TooltipTrigger } from '@jobber-space/components/tooltip';

import { siteColors } from '#/lib/site-colors';
import type { Seed } from '#/lib/site-colors';

const seedLabels: { seed: Seed; label: string }[] = [
  { seed: 'brand', label: 'Brand' },
  { seed: 'neutral', label: 'Neutral' },
  { seed: 'ok', label: 'Success' },
  { seed: 'warn', label: 'Warning' },
  { seed: 'bad', label: 'Danger' },
  { seed: 'info', label: 'Info' },
];

/* Invented brand colours to start from, the kit's first. */
const brands = [
  defaultSeeds.brand,
  '#0f766e',
  '#15803d',
  '#0369a1',
  '#4f46e5',
  '#7c3aed',
  '#e11d48',
  '#ea580c',
];

/**
 * The colours of the whole playground: the six every other one is computed from, changed as they
 * are dragged, light and dark at once, and kept in this browser (`siteColors`). Any one token is on
 * the theme editor's page.
 */
export function SiteColors() {
  const seeds = useSyncExternalStore(siteColors.subscribe, siteColors.get, siteColors.getServer);
  const [seed, setSeed] = useState<Seed>('brand');
  // The picker keeps its own position while it is dragged; a reset starts another one.
  const [resets, setResets] = useState(0);
  const [open, setOpen] = useState(false);

  const label = seedLabels.find((entry) => entry.seed === seed)?.label;

  const reset = () => {
    siteColors.reset();
    setResets((count) => count + 1);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Tooltip type="label">
        <TooltipTrigger
          render={
            <PopoverTrigger
              render={<Button variant="ghost" tone="neutral" aria-label="Site colours" />}
            />
          }
        >
          <PaletteIcon aria-hidden />
        </TooltipTrigger>
        <TooltipContent>Site colours</TooltipContent>
      </Tooltip>
      <PopoverContent align="end" className="flex w-80 flex-col gap-4">
        <PopoverHeader>
          <PopoverTitle>Site colours</PopoverTitle>
          <PopoverDescription>
            Every other colour is computed from these, light and dark.
          </PopoverDescription>
        </PopoverHeader>
        <ToggleGroup
          aria-label="Colour to change"
          value={[seed]}
          onValueChange={(value) => setSeed(value[0] ?? seed)}
          className="grid grid-cols-3 gap-1"
        >
          {seedLabels.map((entry) => (
            <Toggle key={entry.seed} value={entry.seed} className="justify-start">
              <span
                aria-hidden
                className="size-4 shrink-0 rounded-sm border border-neutral"
                style={{ background: seeds[entry.seed] ?? defaultSeeds[entry.seed] }}
              />
              {entry.label}
            </Toggle>
          ))}
        </ToggleGroup>
        <Field>
          <FieldLabel>{label}</FieldLabel>
          <ColorPicker
            key={`${seed}-${resets}`}
            defaultValue={seeds[seed] ?? defaultSeeds[seed]}
            onValueChange={(color) => siteColors.set(seed, color)}
          >
            <ColorPickerArea>
              <ColorPickerAreaThumb />
            </ColorPickerArea>
            <ColorPickerSlider channel="hue">
              <ColorPickerSliderThumb />
            </ColorPickerSlider>
            <div className="flex items-center gap-2">
              <ColorPickerSwatch />
              <ColorPickerInput />
              <ColorPickerEyeDropper />
            </div>
            {seed === 'brand' && (
              <ColorPickerSwatches>
                {brands.map((brand) => (
                  <ColorPickerSwatchItem key={brand} value={brand} />
                ))}
              </ColorPickerSwatches>
            )}
          </ColorPicker>
        </Field>
        <PopoverFooter>
          <TextLink
            render={<Link href="/theme-editor" onClick={() => setOpen(false)} />}
            className="me-auto"
          >
            Theme editor
          </TextLink>
          <Button
            size="sm"
            variant="outline"
            tone="neutral"
            disabled={Object.keys(seeds).length === 0}
            onClick={reset}
          >
            Reset
          </Button>
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  );
}
