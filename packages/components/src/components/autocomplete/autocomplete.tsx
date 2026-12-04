'use client';

import * as Sdk from '@ui-sdk/react/autocomplete';
import { ChevronDownIcon, XIcon } from 'lucide-react';
import { createContext, use } from 'react';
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

/** Set by AutocompleteInputGroup: an input inside it leaves the buttons to the group. */
const InGroupContext = createContext(false);

/**
 * Holds the input and the clear and trigger buttons, which lie over the input's end: the
 * input is the frame, since ui-sdk places the suggestions against it. For buttons of one's
 * own; AutocompleteInput's `showClear` and `showTrigger` draw the usual ones without it.
 */
export function AutocompleteInputGroup({ className, ...props }: ComponentProps<'div'>) {
  return (
    <InGroupContext value>
      <div
        data-slot="autocomplete-input-group"
        className={cn(styles.inputGroup(), className)}
        {...props}
      />
    </InGroupContext>
  );
}

export type AutocompleteInputProps = Loose<
  Omit<ComponentProps<typeof Sdk.AutocompleteInput>, 'size'>
> & {
  size?: ControlSize | undefined;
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
  size,
  showClear = false,
  showTrigger = false,
  clearLabel = 'Clear',
  triggerLabel = 'Show suggestions',
  className,
  ...props
}: AutocompleteInputProps) {
  const inGroup = use(InGroupContext);

  const input = (
    <Sdk.AutocompleteInput
      className={mergeClass(styles.input({ size }), className)}
      {...defined(props)}
    />
  );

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
