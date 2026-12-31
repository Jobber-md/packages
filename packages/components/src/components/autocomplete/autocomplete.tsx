'use client';

import * as Headless from '@ui-sdk/react/autocomplete';
import { createContext, use } from 'react';
import type { ComponentProps } from 'react';

import { withLook } from '#/sdk/look.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import type { Look } from '#/variants/variant-of.js';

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
 *   <AutocompleteInput aria-label="Department" showClear />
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
export function Autocomplete(props: Loose<ComponentProps<typeof Headless.Autocomplete>>) {
  return <Headless.Autocomplete {...defined(props)} />;
}

export {
  AutocompleteArrow,
  AutocompleteGroup,
  AutocompleteItemText,
  createAutocompleteController,
} from '@ui-sdk/react/autocomplete';
export type { AutocompleteController } from '@ui-sdk/react/autocomplete';

export function AutocompleteLabel(props: Loose<ComponentProps<typeof Headless.AutocompleteLabel>>) {
  return <Headless.AutocompleteLabel {...defined(props)} />;
}

/** Set by AutocompleteInputGroup: an input inside it leaves the buttons to the group. */
const InGroupContext = createContext(false);

/**
 * Holds the input and the clear and trigger buttons, which lie over the input's end: the
 * input is the frame, since ui-sdk places the suggestions against it. For buttons of one's
 * own; AutocompleteInput's `showClear` and `showTrigger` draw the usual ones without it.
 */
export function AutocompleteInputGroup(props: ComponentProps<'div'>) {
  return (
    <InGroupContext value>
      <div data-slot="autocomplete-input-group" {...props} />
    </InGroupContext>
  );
}

export type AutocompleteInputProps = Loose<
  Omit<ComponentProps<typeof Headless.AutocompleteInput>, 'size'>
> &
  Look<'autocomplete-input'> & {
    /** The button that empties the field, over its end while there is text. */
    showClear?: boolean | undefined;
    /** The chevron that opens the suggestions, at the field's end. */
    showTrigger?: boolean | undefined;
    /** The clear button's name and tooltip: "Clear" by default. */
    clearLabel?: string | undefined;
    /** The chevron's name for a screen reader: "Show suggestions" by default. */
    triggerLabel?: string | undefined;
  };

/**
 * The text field, the frame of the whole. With `showClear` or `showTrigger` it draws those
 * buttons over its end; in an AutocompleteInputGroup it leaves them to the group.
 */
export function AutocompleteInput({
  showClear = false,
  showTrigger = false,
  clearLabel = 'Clear',
  triggerLabel = 'Show suggestions',
  ...props
}: AutocompleteInputProps) {
  const inGroup = use(InGroupContext);

  const input = <Headless.AutocompleteInput {...defined(withLook('autocomplete-input', props))} />;

  if (inGroup || (!showClear && !showTrigger)) {
    return input;
  }

  return (
    <AutocompleteInputGroup>
      {input}
      {showClear ? <AutocompleteClear aria-label={clearLabel} /> : null}
      {showTrigger ? <AutocompleteTrigger aria-label={triggerLabel} /> : null}
    </AutocompleteInputGroup>
  );
}

/** Opens and closes the suggestions, out of the tab order; a chevron unless given children. */
export function AutocompleteTrigger({
  children,
  ...props
}: Loose<ComponentProps<typeof Headless.AutocompleteTrigger>>) {
  return (
    <Headless.AutocompleteTrigger {...defined(props)}>
      {children ?? <span data-slot="autocomplete-trigger-icon" aria-hidden />}
    </Headless.AutocompleteTrigger>
  );
}

export interface AutocompleteClearProps extends Loose<
  ComponentProps<typeof Headless.AutocompleteClear>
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
  children,
  'aria-label': label = 'Clear',
  ...props
}: AutocompleteClearProps) {
  return (
    <Headless.AutocompleteClear aria-label={label} title={label} {...defined(props)}>
      {children ?? <span data-slot="autocomplete-clear-icon" aria-hidden />}
    </Headless.AutocompleteClear>
  );
}

/**
 * The popup: 4px off the input, as wide, 8px clear of the
 * viewport edges. Placement props (side, align, sideOffset, anchor) and `className` go to it.
 */
export function AutocompleteContent({
  sideOffset = 4,
  collisionPadding = 8,
  ...props
}: Loose<ComponentProps<typeof Headless.AutocompleteContent>> & Look<'autocomplete-content'>) {
  return (
    <Headless.AutocompleteContent
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      {...defined(withLook('autocomplete-content', props))}
    />
  );
}

export function AutocompleteStatus(
  props: Loose<ComponentProps<typeof Headless.AutocompleteStatus>>,
) {
  return <Headless.AutocompleteStatus {...defined(props)} />;
}

export function AutocompleteEmpty(props: Loose<ComponentProps<typeof Headless.AutocompleteEmpty>>) {
  return <Headless.AutocompleteEmpty {...defined(props)} />;
}

export function AutocompleteList(props: Loose<ComponentProps<typeof Headless.AutocompleteList>>) {
  return <Headless.AutocompleteList {...defined(props)} />;
}

export function AutocompleteSeparator(
  props: Loose<ComponentProps<typeof Headless.AutocompleteSeparator>>,
) {
  return <Headless.AutocompleteSeparator {...defined(props)} />;
}

export function AutocompleteGroupLabel(
  props: Loose<ComponentProps<typeof Headless.AutocompleteGroupLabel>>,
) {
  return <Headless.AutocompleteGroupLabel {...defined(props)} />;
}

/** One suggestion: choosing it fills the field with its text. */
export function AutocompleteItem(props: Loose<ComponentProps<typeof Headless.AutocompleteItem>>) {
  return <Headless.AutocompleteItem {...defined(props)} />;
}
