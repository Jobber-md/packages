'use client';

import { renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import * as Headless from '@ui-sdk/react/select';
import type { ComponentProps, ReactNode } from 'react';

import type { ClassName } from '#/sdk/class-name.js';
import { withLook } from '#/sdk/look.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import type { Look } from '#/variants/variant-of.js';

/** What ui-sdk holds for a `null` option. Never a value of ours: values are ids and codes. */
const NONE = '@jobber-space/components/select:none';

type ListEntry = Headless.ListData<unknown>[number];

function isGroup(entry: ListEntry): entry is Headless.ListGroup<unknown> {
  return typeof entry === 'object' && entry !== null && 'type' in entry && entry.type === 'group';
}

function isItem(entry: ListEntry): entry is Headless.ListItem<unknown> {
  return typeof entry === 'object' && entry !== null && !('type' in entry);
}

function hasNone(items: Headless.ListData<unknown>): boolean {
  return items.some((entry) =>
    isGroup(entry) ? hasNone(entry.items) : isItem(entry) && entry.value === null,
  );
}

function withNone(items: Headless.ListData<unknown>): Headless.ListData<unknown> {
  return items.map((entry) => {
    if (isGroup(entry)) {
      return { ...entry, items: withNone(entry.items) as Headless.ListGroup<unknown>['items'] };
    }

    return isItem(entry) && entry.value === null ? { ...entry, value: NONE } : entry;
  });
}

function toHeadless(value: unknown): unknown {
  return value === null ? NONE : value;
}

function fromHeadless(value: unknown): unknown {
  return value === NONE ? null : value;
}

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

/**
 * The root's props: ui-sdk's, each also taking an explicit `undefined` (`disabled={locked}`)
 * and `items` read-only, as Base UI's did; ui-sdk's refuse both (upstream type issue) and
 * read `undefined` as unset.
 */
export type SelectProps<T = string, Multiple extends boolean | undefined = false> = Loose<
  DistributiveOmit<Headless.SelectProps<T, Multiple>, 'items'>,
  'multiple'
> & {
  /** The items as data (`{ value, label }`), for the labels before the list opens. */
  items?: readonly Headless.ListData<T>[number][] | undefined;
};

/** Every form of the root's props at once, as the wrapper hands them on. */
type AnySelectProps = Headless.SelectProps<unknown, boolean>;

/**
 * The root. A screen reader hears `announcement` (ui-sdk's "3 results" by default) after
 * typing pauses in a SelectInput. A `null` item in `items` is a choice of
 * its own (see above).
 *
 * On ui-sdk: the content is the popup itself, placed against its trigger and shown in the
 * browser's top layer, in place, without a portal or a positioner. Each part sets its own
 * `data-slot` (`select-trigger`, `select-content`, `select-item`, …). Inside a Field, the
 * field's label names the trigger, its description and error describe it, and its
 * `invalid` marks it (`aria-invalid`, `data-invalid`).
 *
 * ```tsx
 * <Select items={items} value={status} onValueChange={setStatus}>
 *   <SelectTrigger aria-label="Status" placeholder="Any status" />
 *   <SelectContent>
 *     {items.map((item) => (
 *       <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
 *     ))}
 *   </SelectContent>
 * </Select>
 * ```
 *
 * `items` on the root (`{ value, label }`, labels as strings) lets the trigger show the
 * chosen label before the list has ever opened, on the server too; the items are still
 * rendered as children, for their styles.
 *
 * **The null option.** An item whose value is `null` ("All statuses", "Not set") is a real
 * choice here, as it was on Base UI; to ui-sdk `null` means nothing is chosen, and the
 * trigger would show the placeholder. So the wrapper stands in a string of its own for
 * `null` on the way in (the value, `items`, `SelectItem value={null}`) and gives `null`
 * back on the way out (`onValueChange`, SelectValue's state): the option shows as chosen,
 * with its check, and callers keep `null` in their state and in the address. It needs the
 * null item in `items`, which is how the wrapper knows the select has one. To ui-sdk that
 * option is a value, so a SelectClear beside it shows while it is chosen: render the clear
 * only while a real value is (ListFilter does).
 */
export function Select<T = string, Multiple extends boolean | undefined = false>(
  props: SelectProps<T, Multiple>,
) {
  const options = props as unknown as AnySelectProps;

  if (options.multiple === true || !options.items || !hasNone(options.items)) {
    return <Headless.Select<unknown, boolean> {...options} />;
  }

  const { items, value, defaultValue, onValueChange, ...rest } = options;

  return (
    <Headless.Select<unknown, boolean>
      {...rest}
      items={withNone(items)}
      {...('value' in options && { value: toHeadless(value) })}
      {...('defaultValue' in options && { defaultValue: toHeadless(defaultValue) })}
      {...(onValueChange && {
        onValueChange: (next: unknown, details: Parameters<typeof onValueChange>[1]) =>
          onValueChange(fromHeadless(next), details),
      })}
    />
  );
}

export { createSelectController, SelectArrow } from '@ui-sdk/react/select';
export type { SelectController } from '@ui-sdk/react/select';

export function SelectLabel(props: Loose<ComponentProps<typeof Headless.SelectLabel>>) {
  return <Headless.SelectLabel {...defined(props)} />;
}

export type SelectTriggerProps = Loose<ComponentProps<typeof Headless.SelectTrigger>> &
  Look<'select-trigger'> & {
    /** What the trigger shows while nothing is chosen, when it draws its own value. */
    placeholder?: string | undefined;
  };

/**
 * Opens the list. Without children it shows the chosen label (or `placeholder`) and the
 * chevron; children replace both, for a value of one's own (a SelectValue with a function).
 */
export function SelectTrigger({ placeholder, children, ...props }: SelectTriggerProps) {
  return (
    <Headless.SelectTrigger {...defined(withLook('select-trigger', props))}>
      {children ?? (
        <>
          <SelectValue placeholder={placeholder} />
          <SelectIcon />
        </>
      )}
    </Headless.SelectTrigger>
  );
}

/** The value's state as our callers see it: `null` for the null option. */
function ours(state: Headless.SelectValueState): Headless.SelectValueState {
  return state.value === NONE ? { ...state, value: null } : state;
}

export interface SelectValueProps extends Loose<
  Omit<ComponentProps<typeof Headless.SelectValue>, 'children'>
> {
  /**
   * The chosen label by default; or a function of the state (`value`, `label`, `labels`,
   * `placeholder`), whose `value` is `null` for the null option.
   */
  children?: ReactNode | ((state: Headless.SelectValueState) => ReactNode);
}

/**
 * The chosen item's label, or the placeholder. The null option reads as the placeholder: the
 * element takes `data-none` while it is chosen.
 */
export function SelectValue({ className, render, children, ...props }: SelectValueProps) {
  return (
    <Headless.SelectValue
      {...(className !== undefined && {
        className: typeof className === 'function' ? (state) => className(ours(state)) : className,
      })}
      render={(element, state) =>
        renderElement(
          'span',
          state.value === NONE ? { ...element, 'data-none': '' } : element,
          render,
          state,
        )
      }
      {...defined(props)}
    >
      {typeof children === 'function' ? (state) => children(ours(state)) : children}
    </Headless.SelectValue>
  );
}

/**
 * The chevron at the trigger's end: ui-sdk has no part for it. Empty, it is the app's CSS's
 * to draw; children take its place.
 */
export function SelectIcon(props: ComponentProps<'span'>) {
  return <span data-slot="select-icon" aria-hidden {...props} />;
}

/**
 * A filter's trigger and its clear button, side by side in one frame (a button
 * can't hold another). Size it as you would the trigger:
 *
 *   <Select items={[{ value: null, label: 'All statuses' }, …]} value={status} onValueChange={setStatus}>
 *     <SelectTriggerGroup className="w-48">
 *       <SelectTrigger aria-label="Status" />
 *       {status ? <SelectClear aria-label="Clear" /> : null}
 *     </SelectTriggerGroup>
 *     <SelectContent>
 *       <SelectItem value={null} count={total}>All statuses</SelectItem>
 *       <SelectItem value="draft" count={9}>Draft</SelectItem>
 *     </SelectContent>
 *   </Select>
 */
export function SelectTriggerGroup(props: ComponentProps<'div'>) {
  return <div data-slot="select-trigger-group" {...props} />;
}

export interface SelectClearProps extends Loose<ComponentProps<typeof Headless.SelectClear>> {
  /** It has only an icon, so this is all a screen reader gets ("Show all statuses"). */
  'aria-label': string;
}

/**
 * The × that chooses nothing (`null`) and gives focus back to the trigger; put it after the
 * trigger in a SelectTriggerGroup, where it stands before the chevron, which keeps opening
 * the list. A button of its own, in the tab order after the trigger. ui-sdk shows it while
 * something is chosen; beside a null option, render it only while a real value is.
 */
export function SelectClear({ children, ...props }: SelectClearProps) {
  return (
    <Headless.SelectClear title={props['aria-label']} {...defined(props)}>
      {children ?? <span data-slot="select-clear-icon" aria-hidden />}
    </Headless.SelectClear>
  );
}

/**
 * The popup: 4px off the trigger, at least as wide, 8px clear of the viewport edges.
 * Placement props (side, align, sideOffset, alignItemWithTrigger) and `className` go to it.
 */
export function SelectContent({
  sideOffset = 4,
  collisionPadding = 8,
  ...props
}: Loose<ComponentProps<typeof Headless.SelectContent>> & Look<'select-content'>) {
  return (
    <Headless.SelectContent
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      {...defined(withLook('select-content', props))}
    />
  );
}

/** The listbox, for content that holds more than items (a SelectInput above them). */
export function SelectList(props: Loose<ComponentProps<typeof Headless.SelectList>>) {
  return <Headless.SelectList {...defined(props)} />;
}

/**
 * A search field over the list, at the top of SelectContent and before a SelectList: typing
 * narrows the items by their labels and `keywords` (the root's `items`), groups with none
 * left hide, and the arrow keys move through what is left while focus stays here. Closing
 * the list empties it. Give it an `aria-label` ("Search countries") and a placeholder.
 */
export function SelectInput(
  props: Loose<ComponentProps<typeof Headless.SelectInput>> & { 'aria-label': string },
) {
  return (
    <div data-slot="select-search">
      <span data-slot="select-search-icon" aria-hidden />
      <Headless.SelectInput {...defined(props)} />
    </div>
  );
}

/** What the list says while the search matches nothing: "No countries found." */
export function SelectEmpty(props: Loose<ComponentProps<typeof Headless.SelectEmpty>>) {
  return <Headless.SelectEmpty {...defined(props)} />;
}

/**
 * How many rows the option leaves: grey, before the
 * check. SelectItem renders it from `count`; use it directly in a custom item.
 */
export function SelectItemCount(props: ComponentProps<'span'>) {
  return <span data-slot="select-item-count" {...props} />;
}

export type SelectItemProps<T = string> = Loose<
  Omit<
    PartProps<'div', Headless.SelectItemState>,
    'value' | 'defaultValue' | 'onChange' | 'onSelect' | 'className' | 'children'
  >
> &
  Loose<Omit<Headless.SelectItemProps<T>, 'value'>> &
  Pick<Headless.SelectItemProps<T>, 'value'> & {
    className?: ClassName<Headless.SelectItemState>;
    /** The option's text; a string is also its label, unless `label` says otherwise. */
    children?: ReactNode;
    /** The option's count, shown grey before the check: a filter's rows, or the total on "All …". */
    count?: ReactNode;
    /**
     * A picture before the text (a flag, a logo): apart from it, so the name, the typing and
     * the search read the text alone.
     */
    icon?: ReactNode;
    /**
     * A line under the text that says more of the option ("Can manage billing"): not the
     * trigger's label, nor what typing finds.
     */
    description?: ReactNode;
  };

/**
 * One option: its label, its description under it and its count when given and, when
 * selected, a check mark at the end. `value={null}` is the null option (see Select).
 */
export function SelectItem<T = string>({
  children,
  count,
  icon,
  description,
  label,
  value,
  ...props
}: SelectItemProps<T>) {
  // The text the trigger shows and typing finds: not the count's digits beside it.
  const text = label ?? (typeof children === 'string' ? children : undefined);
  const itemText = <Headless.SelectItemText>{children}</Headless.SelectItemText>;

  return (
    <Headless.SelectItem<unknown>
      value={toHeadless(value)}
      {...(text !== undefined && { label: text })}
      {...defined(props)}
    >
      {icon ? <Headless.SelectItemIcon>{icon}</Headless.SelectItemIcon> : null}
      {description === undefined || description === null ? (
        itemText
      ) : (
        <span data-slot="select-item-body">
          {itemText}
          <span data-slot="select-item-description">{description}</span>
        </span>
      )}
      {count === undefined || count === null ? null : <SelectItemCount>{count}</SelectItemCount>}
      <Headless.SelectItemIndicator>
        <span data-slot="select-item-indicator-icon" aria-hidden />
      </Headless.SelectItemIndicator>
    </Headless.SelectItem>
  );
}

export type SelectSelectAllProps = Omit<
  Loose<ComponentProps<typeof Headless.SelectSelectAll>>,
  'children'
> & {
  /** Its text: "Select all" unless given. */
  children?: ReactNode;
};

/**
 * For a `multiple` select: chooses every enabled item, or clears them all once they are. Its
 * mark is a check when all are chosen, a dash when some are. In a SelectGroup it covers that
 * group's items; otherwise every item. A SelectSeparator after it sets it apart.
 */
export function SelectSelectAll({ children = 'Select all', ...props }: SelectSelectAllProps) {
  return (
    <Headless.SelectSelectAll {...defined(props)}>
      {(state) => (
        <>
          <span data-slot="select-item-text">{children}</span>
          <span data-slot="select-item-indicator" aria-hidden>
            {state.checked || state.indeterminate ? (
              <span data-slot="select-item-indicator-icon" />
            ) : null}
          </span>
        </>
      )}
    </Headless.SelectSelectAll>
  );
}

export type SelectStatusProps = Omit<
  Loose<ComponentProps<typeof Headless.SelectStatus>>,
  'children'
> & {
  /** What it says while results load: "Loading…" by default. */
  loadingText?: string | undefined;
  /** What it says when they failed to load: "Couldn't load the options." by default. */
  errorText?: string | undefined;
  /** What a screen reader hears of how many show, once typing pauses: "3 results" by default. */
  resultsText?: ((count: number) => string) | undefined;
};

/**
 * The list's state at its end, for options that load (`useAsyncOptions`): "Loading…" while
 * they do, the error when they fail. Otherwise only a screen reader hears it: how many
 * results show. With it, Select stops saying the counts through the page's own live region.
 */
export function SelectStatus({
  loadingText = 'Loading…',
  errorText = "Couldn't load the options.",
  resultsText = englishResults,
  ...props
}: SelectStatusProps) {
  return (
    <Headless.SelectStatus {...defined(props)}>
      {(state) =>
        state.loading ? (
          loadingText
        ) : state.status === 'error' ? (
          <span data-slot="select-status-text">{errorText}</span>
        ) : (
          <span data-slot="select-results-text">{resultsText(state.count)}</span>
        )
      }
    </Headless.SelectStatus>
  );
}

/** "No results", "1 result", "3 results". */
function englishResults(count: number) {
  return count === 0 ? 'No results' : count === 1 ? '1 result' : `${count} results`;
}

export { SelectGroup } from '@ui-sdk/react/select';

export function SelectGroupLabel(props: Loose<ComponentProps<typeof Headless.SelectGroupLabel>>) {
  return <Headless.SelectGroupLabel {...defined(props)} />;
}

export function SelectSeparator(props: Loose<ComponentProps<typeof Headless.SelectSeparator>>) {
  return <Headless.SelectSeparator {...defined(props)} />;
}
