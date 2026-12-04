'use client';

import * as Sdk from '@ui-sdk/react/autocomplete';
import { ChevronDownIcon, XIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import type { ControlSize } from '#/styles/recipes.js';
import { cn, mergeClass } from '#/utils/cn.js';

import { autocompleteStyles } from './autocomplete.styles.js';

const styles = autocompleteStyles();

/**
 * The root. A screen reader hears `announcement` (ui-sdk's "3 results" by default) after
 * typing pauses: how many suggestions match.
 *
 * On ui-sdk: a text field whose value is the text, with suggestions in a popup placed
 * against the input and shown in the browser's top layer, in place, without a portal
 * or a positioner. Each part sets its own `data-slot` (`autocomplete-input`,
 * `autocomplete-content`, `autocomplete-item`, …).
 *
 * ```tsx
 * <Autocomplete items={departments}>
 *   <AutocompleteInputGroup>
 *     <AutocompleteInput aria-label="Department" />
 *   </AutocompleteInputGroup>
 *   <AutocompleteContent>
 *     <AutocompleteEmpty>No results.</AutocompleteEmpty>
 *     <AutocompleteList>
 *       {departments.map((name) => (
 *         <AutocompleteItem key={name} value={name}>{name}</AutocompleteItem>
 *       ))}
 *     </AutocompleteList>
 *   </AutocompleteContent>
 * </Autocomplete>
 * ```
 */
export function Autocomplete(props: Loose<ComponentProps<typeof Sdk.Autocomplete>>) {
  return <Sdk.Autocomplete {...defined(props)} />;
}

export {
  AutocompleteArrow,
  AutocompleteGroup,
  AutocompleteItemText,
  createAutocompleteController,
} from '@ui-sdk/react/autocomplete';
export type { AutocompleteController } from '@ui-sdk/react/autocomplete';

export function AutocompleteLabel({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.AutocompleteLabel>>) {
  return (
    <Sdk.AutocompleteLabel className={mergeClass(styles.label(), className)} {...defined(props)} />
  );
}

/**
 * Holds the input and the clear and trigger buttons, which lie over the input's end: the
 * input is the frame, since ui-sdk places the suggestions against it.
 */
export function AutocompleteInputGroup({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="autocomplete-input-group"
      className={cn(styles.inputGroup(), className)}
      {...props}
    />
  );
}

export function AutocompleteInput({
  size,
  className,
  ...props
}: Loose<Omit<ComponentProps<typeof Sdk.AutocompleteInput>, 'size'>> & {
  size?: ControlSize | undefined;
}) {
  return (
    <Sdk.AutocompleteInput
      className={mergeClass(styles.input({ size }), className)}
      {...defined(props)}
    />
  );
}

/** Opens and closes the suggestions, out of the tab order; a chevron unless given children. */
export function AutocompleteTrigger({
  className,
  children,
  ...props
}: Loose<ComponentProps<typeof Sdk.AutocompleteTrigger>>) {
  return (
    <Sdk.AutocompleteTrigger
      className={mergeClass(styles.trigger(), className)}
      {...defined(props)}
    >
      {children ?? <ChevronDownIcon aria-hidden />}
    </Sdk.AutocompleteTrigger>
  );
}

export interface AutocompleteClearProps extends Loose<
  Loose<ComponentProps<typeof Sdk.AutocompleteClear>>
> {
  /**
   * It has only an icon, so this is all a screen reader gets, and its tooltip: "Clear" by
   * default; better the field's own ("Clear search").
   */
  'aria-label'?: string | undefined;
}

/**
 * Empties the field; shown while there's text. Put it before the AutocompleteTrigger: the
 * chevron stays at the end.
 */
export function AutocompleteClear({
  className,
  children,
  'aria-label': label = 'Clear',
  ...props
}: AutocompleteClearProps) {
  return (
    <Sdk.AutocompleteClear
      aria-label={label}
      title={label}
      className={mergeClass(styles.clear(), className)}
      {...defined(props)}
    >
      {children ?? <XIcon aria-hidden />}
    </Sdk.AutocompleteClear>
  );
}

/**
 * The popup: 4px off the input, as wide, 8px clear of the
 * viewport edges. Placement props (side, align, sideOffset, anchor) and `className` go to it.
 */
export function AutocompleteContent({
  className,
  sideOffset = 4,
  collisionPadding = 8,
  ...props
}: Loose<ComponentProps<typeof Sdk.AutocompleteContent>>) {
  return (
    <Sdk.AutocompleteContent
      className={mergeClass(styles.content(), className)}
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      {...defined(props)}
    />
  );
}

export function AutocompleteStatus({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.AutocompleteStatus>>) {
  return (
    <Sdk.AutocompleteStatus
      className={mergeClass(styles.status(), className)}
      {...defined(props)}
    />
  );
}

export function AutocompleteEmpty({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.AutocompleteEmpty>>) {
  return (
    <Sdk.AutocompleteEmpty className={mergeClass(styles.empty(), className)} {...defined(props)} />
  );
}

export function AutocompleteList({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.AutocompleteList>>) {
  return (
    <Sdk.AutocompleteList className={mergeClass(styles.list(), className)} {...defined(props)} />
  );
}

export function AutocompleteSeparator({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.AutocompleteSeparator>>) {
  return (
    <Sdk.AutocompleteSeparator
      className={mergeClass(styles.separator(), className)}
      {...defined(props)}
    />
  );
}

export function AutocompleteGroupLabel({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.AutocompleteGroupLabel>>) {
  return (
    <Sdk.AutocompleteGroupLabel
      className={mergeClass(styles.groupLabel(), className)}
      {...defined(props)}
    />
  );
}

/** One suggestion: choosing it fills the field with its text. */
export function AutocompleteItem({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.AutocompleteItem>>) {
  return (
    <Sdk.AutocompleteItem className={mergeClass(styles.item(), className)} {...defined(props)} />
  );
}
