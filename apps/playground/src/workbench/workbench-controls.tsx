'use client';

import { useId } from 'react';

import { Input } from '@jobber-space/components/input';
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from '@jobber-space/components/segmented-control';
import {
  Select,
  SelectContent,
  SelectIcon,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@jobber-space/components/select';
import { Switch, SwitchThumb } from '@jobber-space/components/switch';

import type { Control, ControlValue, Controls } from '#/catalog/controls';

// A segmented control while its values fit the panel's width; a select past that.
const segmentedFits = (options: readonly string[]) =>
  options.length <= 4 && options.join('').length <= 22;

function ControlField({
  name,
  control,
  value,
  onChange,
}: {
  name: string;
  control: Control;
  value: ControlValue | undefined;
  onChange: (value: ControlValue) => void;
}) {
  const id = useId();

  if (control.kind === 'boolean') {
    return (
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="font-mono text-sm text-neutral">
          {name}
        </label>
        <Switch id={id} checked={value === true} onCheckedChange={(checked) => onChange(checked)}>
          <SwitchThumb />
        </Switch>
      </div>
    );
  }

  const label = (
    <label htmlFor={id} className="font-mono text-sm text-neutral">
      {name}
    </label>
  );

  if (control.kind === 'text') {
    return (
      <div className="flex flex-col gap-1.5">
        {label}
        <Input id={id} value={String(value)} onChange={(event) => onChange(event.target.value)} />
      </div>
    );
  }

  if (segmentedFits(control.options)) {
    return (
      <div className="flex flex-col gap-1.5">
        <span className="font-mono text-sm text-neutral">{name}</span>
        <SegmentedControl
          aria-label={name}
          size="sm"
          value={String(value)}
          onValueChange={(next) => next !== null && onChange(next)}
          className="w-full"
        >
          <SegmentedControlIndicator />
          {control.options.map((option) => (
            <SegmentedControlItem key={option} value={option} className="flex-1">
              {option}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      <span className="font-mono text-sm text-neutral">{name}</span>
      <Select
        items={control.options.map((option) => ({ value: option, label: option }))}
        value={String(value)}
        onValueChange={(next: string | null) => next !== null && onChange(next)}
      >
        <SelectTrigger aria-label={name} className="w-full">
          <SelectValue />
          <SelectIcon />
        </SelectTrigger>
        <SelectContent sideOffset={6}>
          {control.options.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

/** A field per control: a switch, a text, or a choice of the recipe's values. */
export function WorkbenchControls({
  controls,
  values,
  onChange,
}: {
  controls: Controls;
  values: Record<string, ControlValue | undefined>;
  onChange: (name: string, value: ControlValue) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      {Object.entries(controls).map(([name, control]) => (
        <ControlField
          key={name}
          name={name}
          control={control}
          value={values[name]}
          onChange={(value) => onChange(name, value)}
        />
      ))}
    </div>
  );
}
