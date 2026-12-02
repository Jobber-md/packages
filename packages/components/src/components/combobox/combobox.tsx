'use client';

import * as Sdk from '@ui-sdk/react/combobox';
import type { PartProps } from '@ui-sdk/react/primitive';
import { CheckIcon, ChevronDownIcon, XIcon } from 'lucide-react';
import { createContext, use } from 'react';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { cn, mergeClass } from '#/utils/cn.js';

import { comboboxStyles } from './combobox.styles.js';

/*
 * On ui-sdk: the content is the popup itself, placed against the frame (a single combobox's
 * input, a multiple one's chips) and shown in the browser's top layer, in place, without a
 * portal or a positioner. Each part sets its own `data-slot` (`combobox-input`,
 * `combobox-content`, `combobox-item`, …). Values are the items' `value`s (ids), and `items`
 * on the root gives the chips and the input their labels before the list has ever opened.
 *
 *   <Combobox items={options} value={id} onValueChange={setId}>
 *     <ComboboxInputGroup>
 *       <ComboboxAddon><SearchIcon /></ComboboxAddon>
 *       <ComboboxInput aria-label={t('skill')} />
 *       <ComboboxClear aria-label={t('clear')} />
 *       <ComboboxTrigger aria-label={t('show')} />
 *     </ComboboxInputGroup>
 *     …
 *   </Combobox>
 *
 *   <Combobox multiple items={options} value={ids} onValueChange={setIds} maxSelected={5}>
 *     <ComboboxChips>
 *       <ComboboxValue>
 *         {(state) =>
 *           (state.value as string[]).map((id, index) => (
 *             <ComboboxChip key={id} value={id}>
 *               {state.labels[index]}
 *               <ComboboxChipRemove aria-label={t('remove', { name: state.labels[index] })} />
 *             </ComboboxChip>
 *           ))
 *         }
 *       </ComboboxValue>
 *       <ComboboxInput aria-label={t('skills')} />
 *     </ComboboxChips>
 *     <ComboboxContent>
 *       <ComboboxEmpty>{t('none')}</ComboboxEmpty>
 *       <ComboboxList>
 *         {options.map((option) => (
 *           <ComboboxItem key={option.value} value={option.value} label={option.label}>
 *             <ComboboxItemIndicator />
 *             {option.label}
 *           </ComboboxItem>
 *         ))}
 *       </ComboboxList>
 *     </ComboboxContent>
 *   </Combobox>
 *
 * The rendered items are filtered by what is typed: the ones that don't match are hidden.
 */

const styles = comboboxStyles();

type Clashing = 'value' | 'defaultValue' | 'onChange' | 'onSelect';

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

/**
 * The root's props: ui-sdk's, each also taking an explicit `undefined` (`disabled={locked}`)
 * and `items` read-only, as Base UI's did; ui-sdk's refuse both (upstream type issue) and
 * read `undefined` as unset.
 */
export type ComboboxProps<T = string, Multiple extends boolean | undefined = false> = Loose<
  DistributiveOmit<Sdk.ComboboxProps<T, Multiple>, 'items'>,
  'multiple'
> & {
  /** The items as data (`{ value, label }`), for the labels before the list opens. */
  items?: readonly Sdk.ListData<T>[number][] | undefined;
};

/** Whether a part sits among a multiple combobox's chips, which are its frame. */
const InChipsContext = createContext(false);

/** Every form of the root's props at once, as the wrapper hands them on. */
type AnyComboboxProps = Sdk.ComboboxProps<unknown, boolean>;

/**
 * The root. A screen reader hears `announcement` after typing pauses ("3 results") and when
 * a chip goes ("Sales removed"), and `pendingAnnouncement` while a ComboboxCreate saves:
 * ui-sdk's English by default, the page's language when the app passes it.
 */
export function Combobox<T = string, Multiple extends boolean | undefined = false>(
  props: ComboboxProps<T, Multiple>,
) {
  const { children, ...options } = props as unknown as AnyComboboxProps;

  return <Sdk.Combobox<unknown, boolean> {...options}>{children}</Sdk.Combobox>;
}

export {
  ComboboxArrow,
  ComboboxGroup,
  ComboboxItemText,
  ComboboxValue,
  type ComboboxController,
  createComboboxController,
} from '@ui-sdk/react/combobox';

export function ComboboxLabel({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.ComboboxLabel>>) {
  return (
    <Sdk.ComboboxLabel className={mergeClass(styles.label(), className)} {...defined(props)} />
  );
}

/**
 * A single combobox's field: the input is the frame, which ui-sdk places the list against, so
 * the icons (ComboboxAddon) and the clear and trigger buttons lie over its ends and it leaves
 * room for them. A multiple combobox's frame is its ComboboxChips instead.
 */
export function ComboboxInputGroup({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="combobox-input-group"
      className={cn(styles.inputGroup(), className)}
      {...props}
    />
  );
}

export interface ComboboxAddonProps extends ComponentProps<'span'> {
  /** Over the input's start (the default), or its end before the buttons. */
  align?: 'start' | 'end';
}

/** An icon over a single combobox's input: a search glass at its start, a spinner at its end. */
export function ComboboxAddon({ align = 'start', className, ...props }: ComboboxAddonProps) {
  return (
    <span
      data-slot="combobox-addon"
      data-align={align}
      className={cn(styles.addon(), className)}
      {...props}
    />
  );
}

export function ComboboxInput({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.ComboboxInput>>) {
  return (
    <Sdk.ComboboxInput
      className={mergeClass(styles.input({ inChips: use(InChipsContext) }), className)}
      {...defined(props)}
    />
  );
}

/** Opens and closes the list, out of the tab order; a chevron unless given children. */
export function ComboboxTrigger({
  className,
  children,
  ...props
}: Loose<ComponentProps<typeof Sdk.ComboboxTrigger>>) {
  return (
    <Sdk.ComboboxTrigger
      className={mergeClass(styles.trigger({ inChips: use(InChipsContext) }), className)}
      {...defined(props)}
    >
      {children ?? <ChevronDownIcon aria-hidden />}
    </Sdk.ComboboxTrigger>
  );
}

export interface ComboboxClearProps extends Loose<ComponentProps<typeof Sdk.ComboboxClear>> {
  /** It has only an icon, so this is all a screen reader gets ("Clear department"). */
  'aria-label': string;
}

/**
 * Empties the input and chooses nothing, keeping focus in the input; shown while there's
 * something to clear. Put it before the ComboboxTrigger: the chevron stays at the end.
 */
export function ComboboxClear({ className, children, ...props }: ComboboxClearProps) {
  return (
    <Sdk.ComboboxClear
      title={props['aria-label']}
      className={mergeClass(styles.clear({ inChips: use(InChipsContext) }), className)}
      {...defined(props)}
    >
      {children ?? <XIcon aria-hidden />}
    </Sdk.ComboboxClear>
  );
}

/**
 * The popup: 4px off the frame (the input, or the chips), as wide, 8px clear of the
 * viewport edges. Placement props (side, align, sideOffset, anchor) and `className` go to it.
 */
export function ComboboxContent({
  className,
  sideOffset = 4,
  collisionPadding = 8,
  ...props
}: Loose<ComponentProps<typeof Sdk.ComboboxContent>>) {
  return (
    <Sdk.ComboboxContent
      className={mergeClass(styles.content(), className)}
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      {...defined(props)}
    />
  );
}

export function ComboboxStatus({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.ComboboxStatus>>) {
  return (
    <Sdk.ComboboxStatus className={mergeClass(styles.status(), className)} {...defined(props)} />
  );
}

export function ComboboxEmpty({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.ComboboxEmpty>>) {
  return (
    <Sdk.ComboboxEmpty className={mergeClass(styles.empty(), className)} {...defined(props)} />
  );
}

export function ComboboxList({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.ComboboxList>>) {
  return <Sdk.ComboboxList className={mergeClass(styles.list(), className)} {...defined(props)} />;
}

export function ComboboxSeparator({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.ComboboxSeparator>>) {
  return (
    <Sdk.ComboboxSeparator
      className={mergeClass(styles.separator(), className)}
      {...defined(props)}
    />
  );
}

export function ComboboxGroupLabel({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.ComboboxGroupLabel>>) {
  return (
    <Sdk.ComboboxGroupLabel
      className={mergeClass(styles.groupLabel(), className)}
      {...defined(props)}
    />
  );
}

export type ComboboxItemProps<T = string> = Loose<
  Omit<PartProps<'div', Sdk.ComboboxItemState>, Clashing> & Sdk.ComboboxItemProps<T>
>;

/** One option; give it `label` when its content isn't plain text, for filtering. */
export function ComboboxItem<T = string>({ className, ...props }: ComboboxItemProps<T>) {
  return (
    <Sdk.ComboboxItem<T> className={mergeClass(styles.item(), className)} {...defined(props)} />
  );
}

/** The check at the item's end, while it's chosen. */
export function ComboboxItemIndicator({
  className,
  children,
  ...props
}: Loose<ComponentProps<typeof Sdk.ComboboxItemIndicator>>) {
  return (
    <Sdk.ComboboxItemIndicator
      className={mergeClass(styles.itemIndicator(), className)}
      {...defined(props)}
    >
      {children ?? <CheckIcon aria-hidden className="size-icon-sm" />}
    </Sdk.ComboboxItemIndicator>
  );
}

/**
 * "Create «…»": an option for the typed text when no item's label matches it. `onCreate`
 * saves it (a promise keeps the option pending) and chooses the new item itself.
 */
export function ComboboxCreate({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.ComboboxCreate>>) {
  return (
    <Sdk.ComboboxCreate className={mergeClass(styles.create(), className)} {...defined(props)} />
  );
}

/**
 * A multiple combobox's frame: ui-sdk's chips part, which it places the list against. The
 * chips wrap inside it with the input among them; the clear and trigger buttons go in it,
 * after the input, and lie over its end.
 */
export function ComboboxChips({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.ComboboxChips>>) {
  return (
    <InChipsContext value>
      <Sdk.ComboboxChips className={mergeClass(styles.chips(), className)} {...defined(props)} />
    </InChipsContext>
  );
}

export type ComboboxChipProps<T = string> = Loose<
  Omit<PartProps<'div', Sdk.ComboboxChipState>, Clashing> & Sdk.ComboboxChipProps<T>
>;

/** One chosen value, `value`; its label unless given children. */
export function ComboboxChip<T = string>({ className, ...props }: ComboboxChipProps<T>) {
  return (
    <Sdk.ComboboxChip<T> className={mergeClass(styles.chip(), className)} {...defined(props)} />
  );
}

/** Removes its chip's value; name it with `aria-label`. */
export function ComboboxChipRemove({
  className,
  children,
  ...props
}: Loose<ComponentProps<typeof Sdk.ComboboxChipRemove>>) {
  return (
    <Sdk.ComboboxChipRemove
      className={mergeClass(styles.chipRemove(), className)}
      {...defined(props)}
    >
      {children ?? <XIcon aria-hidden />}
    </Sdk.ComboboxChipRemove>
  );
}
