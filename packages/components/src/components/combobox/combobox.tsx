'use client';

import * as Headless from '@ui-sdk/react/combobox';
import type { PartProps } from '@ui-sdk/react/primitive';
import { Children, createContext, isValidElement, use } from 'react';
import type { ComponentProps, ReactNode, RefObject } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';

import type { ComboboxSize } from './combobox-variants.js';

type Clashing = 'value' | 'defaultValue' | 'onChange' | 'onSelect';

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

/**
 * The root's props: ui-sdk's, each also taking an explicit `undefined` (`disabled={locked}`)
 * and `items` read-only, as Base UI's did; ui-sdk's refuse both (upstream type issue) and
 * read `undefined` as unset.
 */
export type ComboboxProps<T = string, Multiple extends boolean | undefined = false> = Loose<
  DistributiveOmit<Headless.ComboboxProps<T, Multiple>, 'items'>,
  'multiple'
> & {
  /** The items as data (`{ value, label }`), for the labels before the list opens. */
  items?: readonly Headless.ListData<T>[number][] | undefined;
};

/** Whether a part sits among a multiple combobox's chips, which are its frame. */
const InChipsContext = createContext(false);

/** Whether an input sits in a ComboboxInputGroup, which is its frame with the buttons. */
const InGroupContext = createContext(false);

/** Every form of the root's props at once, as the wrapper hands them on. */
type AnyComboboxProps = Headless.ComboboxProps<unknown, boolean>;

/**
 * The root. A screen reader hears `announcement` after typing pauses ("3 results") and when
 * a chip goes ("Sales removed"), and `pendingAnnouncement` while a ComboboxCreate saves:
 * ui-sdk's English by default, the page's language when the app passes it.
 *
 * On ui-sdk: the content is the popup itself, placed against the frame (a single combobox's
 * input, a multiple one's chips) and shown in the browser's top layer, in place, without a
 * portal or a positioner. Each part sets its own `data-slot` (`combobox-input`,
 * `combobox-content`, `combobox-item`, …). Values are the items' `value`s (ids), and `items`
 * on the root gives the chips and the input their labels before the list has ever opened.
 *
 * ```tsx
 * <Combobox items={options} value={id} onValueChange={setId}>
 *   <ComboboxInput aria-label="Skill" showClear clearLabel="Clear" />
 *   <ComboboxContent>
 *     <ComboboxEmpty>No results.</ComboboxEmpty>
 *     <ComboboxList>
 *       {(option: Option) => (
 *         <ComboboxItem key={option.value} value={option.value} label={option.label}>
 *           {option.label}
 *         </ComboboxItem>
 *       )}
 *     </ComboboxList>
 *   </ComboboxContent>
 * </Combobox>
 *
 * <Combobox multiple items={options} value={ids} onValueChange={setIds} maxSelected={5}>
 *   <ComboboxChips>
 *     <ComboboxValue>
 *       {(state) =>
 *         (state.value as string[]).map((id, index) => (
 *           <ComboboxChip key={id} value={id} removeLabel={`Remove ${state.labels[index]}`}>
 *             {state.labels[index]}
 *           </ComboboxChip>
 *         ))
 *       }
 *     </ComboboxValue>
 *     <ComboboxInput aria-label="Skills" />
 *   </ComboboxChips>
 *   <ComboboxContent>…</ComboboxContent>
 * </Combobox>
 * ```
 *
 * A ComboboxInput alone is the whole field: its frame, the chevron and, with `showClear`, the
 * clear button. ComboboxInputGroup builds it by hand, for an icon over the input
 * (ComboboxAddon) or buttons of one's own. Each item shows its check while chosen.
 *
 * The rendered items are filtered by what is typed: the ones that don't match are hidden.
 */
export function Combobox<T = string, Multiple extends boolean | undefined = false>(
  props: ComboboxProps<T, Multiple>,
) {
  const { children, ...options } = props as unknown as AnyComboboxProps;

  return <Headless.Combobox<unknown, boolean> {...options}>{children}</Headless.Combobox>;
}

export {
  ComboboxArrow,
  ComboboxGroup,
  ComboboxItemText,
  ComboboxValue,
  createComboboxController,
} from '@ui-sdk/react/combobox';
export type { ComboboxController } from '@ui-sdk/react/combobox';

export function ComboboxLabel(props: Loose<ComponentProps<typeof Headless.ComboboxLabel>>) {
  return <Headless.ComboboxLabel {...defined(props)} />;
}

/**
 * A single combobox's field built by hand, for an icon over the input (ComboboxAddon) or
 * buttons of one's own; a ComboboxInput alone brings its frame and buttons itself. The input
 * is the frame, which ui-sdk places the list against, so
 * the icons (ComboboxAddon) and the clear and trigger buttons lie over its ends and it leaves
 * room for them. A multiple combobox's frame is its ComboboxChips instead.
 */
export function ComboboxInputGroup(props: ComponentProps<'div'>) {
  return (
    <InGroupContext value>
      <div data-slot="combobox-input-group" {...props} />
    </InGroupContext>
  );
}

export interface ComboboxAddonProps extends ComponentProps<'span'> {
  /** Over the input's start (as without one), or its end before the buttons. */
  align?: 'start' | 'end' | undefined;
}

/** An icon over a single combobox's input: a search glass at its start, a spinner at its end. */
export function ComboboxAddon({ align, ...props }: ComboboxAddonProps) {
  return <span data-slot="combobox-addon" data-align={align} {...props} />;
}

export type ComboboxInputProps = Loose<
  Omit<ComponentProps<typeof Headless.ComboboxInput>, 'size'>
> & {
  /**
   * The chevron that opens the list, after the input: on by default for a single combobox
   * (whose ComboboxInput brings its frame), off among chips. Ignored in a ComboboxInputGroup,
   * which has its own buttons.
   */
  showTrigger?: boolean | undefined;
  /** The button that clears the choice and the text, shown while there is something to clear. */
  showClear?: boolean | undefined;
  /** The chevron's name for a screen reader: "Show options" by default. */
  triggerLabel?: string | undefined;
  /** The clear button's name and tooltip: "Clear" by default. */
  clearLabel?: string | undefined;
  /** The field's height alone: sm 32, md 36 (the default), lg 40 px. Among chips, ComboboxChips' `size`. */
  size?: ComboboxSize | undefined;
};

/**
 * The text field that filters the list. Alone, it is a single combobox's whole field: its
 * frame, with the chevron (`showTrigger`, on) and the clear button (`showClear`) over its end.
 * Among ComboboxChips it is bare, the buttons after it when asked; in a ComboboxInputGroup it
 * is bare too, beside the buttons written there.
 */
export function ComboboxInput({
  showTrigger,
  showClear = false,
  triggerLabel = 'Show options',
  clearLabel = 'Clear',
  size,
  ...props
}: ComboboxInputProps) {
  const inChips = use(InChipsContext);
  const inGroup = use(InGroupContext);
  const input = <Headless.ComboboxInput {...defined(props)} data-size={size} />;

  if (inGroup) {
    return input;
  }

  // Among chips the buttons are asked for; alone the chevron is there unless turned off.
  const trigger = showTrigger ?? !inChips;
  const buttons = (
    <>
      {showClear ? <ComboboxClear aria-label={clearLabel} /> : null}
      {trigger ? <ComboboxTrigger aria-label={triggerLabel} /> : null}
    </>
  );

  if (inChips) {
    return (
      <>
        {input}
        {buttons}
      </>
    );
  }

  return (
    <ComboboxInputGroup>
      {input}
      {buttons}
    </ComboboxInputGroup>
  );
}

/** Opens and closes the list, out of the tab order; a chevron unless given children. */
export function ComboboxTrigger({
  children,
  ...props
}: Loose<ComponentProps<typeof Headless.ComboboxTrigger>>) {
  return (
    <Headless.ComboboxTrigger {...defined(props)}>
      {children ?? <span data-slot="combobox-trigger-icon" aria-hidden />}
    </Headless.ComboboxTrigger>
  );
}

export interface ComboboxClearProps extends Loose<ComponentProps<typeof Headless.ComboboxClear>> {
  /**
   * It has only an icon, so this is all a screen reader gets, and its tooltip: "Clear" by
   * default; better the field's own ("Clear department").
   */
  'aria-label'?: string | undefined;
}

/**
 * Empties the input and chooses nothing, keeping focus in the input; shown while there's
 * something to clear. Put it before the ComboboxTrigger: the chevron stays at the end.
 */
export function ComboboxClear({
  children,
  'aria-label': label = 'Clear',
  ...props
}: ComboboxClearProps) {
  return (
    <Headless.ComboboxClear aria-label={label} title={label} {...defined(props)}>
      {children ?? <span data-slot="combobox-clear-icon" aria-hidden />}
    </Headless.ComboboxClear>
  );
}

type HeadlessContentProps = ComponentProps<typeof Headless.ComboboxContent>;

export type ComboboxContentProps = Loose<Omit<HeadlessContentProps, 'anchor'>> & {
  /** What it opens against instead of the frame: an element, a ref to one, a selector, a point. */
  anchor?: HeadlessContentProps['anchor'] | RefObject<HTMLElement | null> | undefined;
};

/**
 * The popup: 4px off the frame (the input, or the chips), as wide, 8px clear of the
 * viewport edges. Placement props (side, align, sideOffset, anchor) and `className` go to it.
 */
export function ComboboxContent({
  sideOffset = 4,
  collisionPadding = 8,
  anchor,
  ...props
}: ComboboxContentProps) {
  return (
    <Headless.ComboboxContent
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      {...defined(props)}
      {...(anchor === undefined ? {} : { anchor: isRef(anchor) ? boxOf(anchor) : anchor })}
    />
  );
}

/* A ref given as the anchor. */
function isRef(anchor: unknown): anchor is RefObject<HTMLElement | null> {
  return typeof anchor === 'object' && anchor !== null && 'current' in anchor;
}

/* The ref's element as ui-sdk measures it, on every check: the one the ref holds then. */
function boxOf(ref: RefObject<HTMLElement | null>) {
  return {
    getBoundingClientRect: () => ref.current?.getBoundingClientRect() ?? new DOMRect(),
  };
}

export function ComboboxStatus(props: Loose<ComponentProps<typeof Headless.ComboboxStatus>>) {
  return <Headless.ComboboxStatus {...defined(props)} />;
}

export function ComboboxEmpty(props: Loose<ComponentProps<typeof Headless.ComboboxEmpty>>) {
  return <Headless.ComboboxEmpty {...defined(props)} />;
}

type HeadlessListProps = ComponentProps<typeof Headless.ComboboxList>;

export type ComboboxListProps<Item = Headless.ListData<unknown>[number]> = Loose<
  Omit<HeadlessListProps, 'children'>
> & {
  /**
   * The items, or a function that renders each of the list's items now (the root's `items`,
   * filtered by what is typed): `(item, index) => <ComboboxItem … />`.
   */
  children?: ReactNode | ((item: Item, index: number) => ReactNode);
};

/** The options; with the root's `items`, `children` may render each: `(item) => …`. */
export function ComboboxList<Item = Headless.ListData<unknown>[number]>({
  children,
  ...props
}: ComboboxListProps<Item>) {
  return (
    <Headless.ComboboxList {...defined(props)}>
      {typeof children === 'function'
        ? (state) =>
            (state.items as unknown as readonly Item[]).map((item, index) => children(item, index))
        : children}
    </Headless.ComboboxList>
  );
}

export function ComboboxSeparator(props: Loose<ComponentProps<typeof Headless.ComboboxSeparator>>) {
  return <Headless.ComboboxSeparator {...defined(props)} />;
}

export function ComboboxGroupLabel(
  props: Loose<ComponentProps<typeof Headless.ComboboxGroupLabel>>,
) {
  return <Headless.ComboboxGroupLabel {...defined(props)} />;
}

export type ComboboxItemProps<T = string> = Loose<
  Omit<PartProps<'div', Headless.ComboboxItemState>, Clashing> & Headless.ComboboxItemProps<T>
>;

/**
 * One option; give it `label` when its content isn't plain text, for filtering. The check at
 * its end while it's chosen comes with it (`indicator={false}` leaves it out); a
 * ComboboxItemIndicator among its children takes its place. `description` is a line under
 * its text, which the input and the filtering don't read.
 */
export function ComboboxItem<T = string>({
  indicator = true,
  description,
  children,
  ...props
}: ComboboxItemProps<T> & {
  indicator?: boolean | undefined;
  /** A line under the text that says more of the option ("Can manage billing"). */
  description?: ReactNode;
}) {
  const own = indicator && !hasIndicator(children);
  const content =
    description === undefined || description === null || typeof children === 'function' ? (
      children
    ) : (
      <span data-slot="combobox-item-body">
        <span>{children}</span>
        <span data-slot="combobox-item-description">{description}</span>
      </span>
    );

  return (
    <Headless.ComboboxItem<T> {...defined(props)}>
      {typeof children === 'function' ? (
        (state: Headless.ComboboxItemState) => (
          <>
            {children(state)}
            {indicator ? <ComboboxItemIndicator /> : null}
          </>
        )
      ) : (
        <>
          {content}
          {own ? <ComboboxItemIndicator /> : null}
        </>
      )}
    </Headless.ComboboxItem>
  );
}

/* Whether the caller put the check in the item already, as before it came with it. */
function hasIndicator(children: unknown) {
  return Children.toArray(children as ReactNode).some(
    (child) => isValidElement(child) && child.type === ComboboxItemIndicator,
  );
}

/** The check at the item's end, while it's chosen. */
export function ComboboxItemIndicator({
  children,
  ...props
}: Loose<ComponentProps<typeof Headless.ComboboxItemIndicator>>) {
  return (
    <Headless.ComboboxItemIndicator {...defined(props)}>
      {children ?? <span data-slot="combobox-item-indicator-icon" aria-hidden />}
    </Headless.ComboboxItemIndicator>
  );
}

/**
 * "Create «…»": an option for the typed text when no item's label matches it. `onCreate`
 * saves it (a promise keeps the option pending) and chooses the new item itself.
 */
export function ComboboxCreate(props: Loose<ComponentProps<typeof Headless.ComboboxCreate>>) {
  return <Headless.ComboboxCreate {...defined(props)} />;
}

/**
 * A multiple combobox's frame: ui-sdk's chips part, which it places the list against. The
 * chips wrap inside it with the input among them; the clear and trigger buttons go in it,
 * after the input, and lie over its end.
 */
export function ComboboxChips({
  size,
  ...props
}: Loose<ComponentProps<typeof Headless.ComboboxChips>> & { size?: ComboboxSize | undefined }) {
  return (
    <InChipsContext value>
      <Headless.ComboboxChips {...defined(props)} data-size={size} />
    </InChipsContext>
  );
}

export type ComboboxChipProps<T = string> = Loose<
  Omit<PartProps<'div', Headless.ComboboxChipState>, Clashing> & Headless.ComboboxChipProps<T>
>;

/**
 * One chosen value, `value`; its label unless given children. `removeLabel` ("Remove Sales",
 * naming the value) adds its remove button after them.
 */
export function ComboboxChip<T = string>({
  removeLabel,
  children,
  ...props
}: ComboboxChipProps<T> & { removeLabel?: string | undefined }) {
  return (
    <Headless.ComboboxChip<T> {...defined(props)}>
      {removeLabel === undefined ? (
        children
      ) : (
        <>
          {children}
          <ComboboxChipRemove aria-label={removeLabel} />
        </>
      )}
    </Headless.ComboboxChip>
  );
}

/** Removes its chip's value; name it with `aria-label`. */
export function ComboboxChipRemove({
  children,
  ...props
}: Loose<ComponentProps<typeof Headless.ComboboxChipRemove>>) {
  return (
    <Headless.ComboboxChipRemove {...defined(props)}>
      {children ?? <span data-slot="combobox-chip-remove-icon" aria-hidden />}
    </Headless.ComboboxChipRemove>
  );
}
