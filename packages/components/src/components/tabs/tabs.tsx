'use client';

import { mergeProps, renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import { createContext, use, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ComponentProps, KeyboardEvent, MouseEvent } from 'react';

import { withLook } from '#/sdk/look.js';
import type { LookAttributes } from '#/sdk/look.js';
import type { Loose } from '#/sdk/loose.js';
import { createChange, createStore, useStore } from '#/utils/store.js';
import type { ChangeDetails, Store } from '#/utils/store.js';
import type { LookAxis } from '#/variants/variant-lists.js';
import type { Look } from '#/variants/variant-of.js';

import { stopAmong, valueAmong } from './tabs-selection.js';
import type { ListedTab } from './tabs-selection.js';

export type TabsOrientation = 'horizontal' | 'vertical';

/** Which way the last selection moved, for the indicator: `none` before any. */
export type TabsDirection = 'none' | 'left' | 'right' | 'up' | 'down';

/** `item-removed`: the selected tab left the list, and the first enabled one takes its place. */
export type TabsChangeReason =
  | 'item-press'
  | 'list-navigation'
  | 'find-in-page'
  | 'item-removed'
  | 'imperative';

export type TabsChangeDetails = ChangeDetails<TabsChangeReason>;

export type TabsState<Value extends string = string> = {
  value: Value | null;
  orientation: TabsOrientation;
  direction: TabsDirection;
};

export type TabsTabState = { selected: boolean; disabled: boolean };

/** `stop` is the tab that takes the Tab key while the selected one isn't in the list. */
type Selection = { value: string | null; direction: TabsDirection; stop: string | null };

type TabsContextValue = {
  store: Store<Selection>;
  id: string;
  orientation: TabsOrientation;
  activation: 'automatic' | 'manual';
  loop: boolean;
  keepMounted: boolean;
  hiddenUntilFound: boolean;
  select(value: string, reason: TabsChangeReason, event: Event | undefined): boolean;
  /** A tab came, left, or changed what it is: the selection is looked at again. */
  tabsChanged: () => void;
};

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabs(part: string) {
  const tabs = use(TabsContext);

  if (!tabs) {
    throw new Error(`${part} goes inside Tabs.`);
  }

  return tabs;
}

type TabsAxes = Pick<Look<'tabs'>, LookAxis>;

/*
 * Each look's attributes, made once: the context's value is the same object for the same look, so
 * the root's re-render doesn't re-render its parts. By name, as a value may be the app's own; one
 * not given is no attribute, on the parts as on the root.
 */
const looks = new Map<string, LookAttributes>();

function lookOf({ variant, tone, size, layout }: TabsAxes = {}): LookAttributes {
  const name = [variant, tone, size, layout].join(' ');
  const look = looks.get(name) ?? withLook({ variant, tone, size, layout });

  looks.set(name, look);

  return look;
}

const TabsLookContext = createContext(lookOf());

function useTabsLook() {
  return use(TabsLookContext);
}

/** A tab's and its panel's ids, from the root's and the value. */
function idsOf(id: string, value: string) {
  const key = value.replaceAll(/\s/g, '_');

  return { tab: `${id}-tab-${key}`, panel: `${id}-panel-${key}` };
}

/** The tabs of a list, its own and not those of tabs inside its panels. */
function tabsIn(list: HTMLElement): HTMLElement[] {
  return [...list.querySelectorAll<HTMLElement>('[role="tab"]')].filter(
    (tab) => tab.closest('[role="tablist"]') === list,
  );
}

/** What the selection is decided by: each tab's value and whether it can be selected. */
function listed(tabs: HTMLElement[]): ListedTab[] {
  return tabs.flatMap(({ dataset }) =>
    dataset['value'] === undefined
      ? []
      : [{ value: dataset['value'], disabled: dataset['disabled'] !== undefined }],
  );
}

/** A change from outside: why, and the event behind it (`imperative`, none, by default). */
export type TabsChangeOptions = { reason?: TabsChangeReason; event?: Event };

/** Selects tabs from anywhere, given to Tabs as `controller`; a write returns `false` when canceled. */
export interface TabsController<Value extends string = string> {
  getValue(): Value | null;
  setValue(value: Value | null, options?: TabsChangeOptions): boolean;
  select(value: Value, options?: TabsChangeOptions): boolean;
  /** Focuses the selected tab, or the first one. */
  focus(): void;
}

type ControllerTarget = {
  store: Store<Selection>;
  select(value: string | null, reason: TabsChangeReason, event: Event | undefined): boolean;
  focus(): void;
};

const targets = new WeakMap<TabsController, ControllerTarget>();

export function createTabsController<Value extends string = string>(): TabsController<Value> {
  const target = () => targets.get(controller);

  const controller: TabsController<Value> = {
    getValue: () => (target()?.store.get().value ?? null) as Value | null,
    setValue: (value, options) =>
      target()?.select(value, options?.reason ?? 'imperative', options?.event) ?? false,
    select: (value, options) => controller.setValue(value, options),
    focus: () => target()?.focus(),
  };

  return controller;
}

export type TabsProps<Value extends string = string> = Loose<
  Omit<PartProps<'div', TabsState<Value>>, 'defaultValue' | 'onChange'>
> &
  Look<'tabs'> & {
    /** The selected tab's value, to control it. */
    value?: Value | null | undefined;
    /** The tab selected at first, when uncontrolled: the first enabled one by default. */
    defaultValue?: Value | null | undefined;
    /** Runs when the selection wants to change; `details.cancel()` stops it. */
    onValueChange?: ((value: Value | null, details: TabsChangeDetails) => void) | undefined;
    /** Which arrow keys move between tabs: left and right (the default), or up and down. */
    orientation?: TabsOrientation | undefined;
    /** `automatic` (the default) selects a tab as arrow keys focus it; `manual` waits for Enter or Space. */
    activation?: 'automatic' | 'manual' | undefined;
    /** Whether arrow keys wrap from the last tab to the first: true by default. */
    loop?: boolean | undefined;
    /** Hidden panels stay in the page, findable: the browser's find in page selects their tab. */
    hiddenUntilFound?: boolean | undefined;
    /** Selects tabs from anywhere: `createTabsController()`. */
    controller?: TabsController<Value> | undefined;
  };

/**
 * The root; `Value` is inferred from `value`, `defaultValue` or `onValueChange`.
 *
 * The WAI-ARIA tabs pattern with no ui-sdk part: a `tablist` of `tab` buttons, each controlling
 * its `tabpanel`; Tab enters the list at the selected tab, arrow keys (left and right, or up and
 * down when vertical, in the page's reading direction), Home and End move between tabs, and
 * select them unless `activation="manual"`, where Enter or Space selects. The selection lives in
 * a store the parts read, so a change re-renders the two tabs and panels it touches.
 *
 * The variant goes on the root; its parts read it from there. Page tabs are the `line` variant
 * in a TabsBar, which draws the line and keeps an end slot:
 *
 * ```tsx
 * <Tabs variant="line" value={value} onValueChange={setValue}>
 *   <TabsBar>
 *     <TabsList aria-label="Answers by status">
 *       <TabsTab value="answers">Answers<TabsTabCount>12</TabsTabCount></TabsTab>
 *     </TabsList>
 *     <TabsEnd>{viewSwitch}</TabsEnd>
 *   </TabsBar>
 * </Tabs>
 * ```
 *
 * A tab that is its own address (`?tab=…`) renders a link, and stays a tab:
 * `<TabsTab value="answers" render={<Link href="?tab=answers" />}>`. The selected tab
 * and its panel carry `data-selected`; `onValueChange` gets `null` only when nothing
 * is selected, which a value from our tabs never asks for. Without `value` or `defaultValue`
 * the first enabled tab is selected once the page is interactive, as it is when `defaultValue`
 * names no tab of the list. A selected tab that leaves the list hands over to the first enabled
 * one, and `onValueChange` hears it (`item-removed`); a `value` of the app's stays as it is.
 */
export function Tabs<Value extends string = string>({
  value,
  defaultValue,
  onValueChange,
  orientation = 'horizontal',
  activation = 'automatic',
  loop = true,
  hiddenUntilFound = false,
  controller,
  variant,
  tone,
  size,
  layout,
  render,
  ...props
}: TabsProps<Value>) {
  const id = useId();
  const look = lookOf({ variant, tone, size, layout });
  const root = useRef<HTMLDivElement>(null);
  const controlled = value !== undefined;

  const [store] = useState(() =>
    createStore<Selection>({ value: value ?? defaultValue ?? null, direction: 'none', stop: null }),
  );

  // What the callbacks read when they run, not when the context was made.
  const latest = useRef({ onValueChange, controlled, orientation });

  useLayoutEffect(() => {
    latest.current = { onValueChange, controlled, orientation };
  });

  const [base] = useState(() => {
    // A `defaultValue` whose tab isn't in the list yet, until it comes or another is chosen.
    let awaited: string | null = defaultValue ?? null;
    let initial = true;
    let due = false;

    const tabsNow = () => {
      const list = root.current?.querySelector<HTMLElement>('[role="tablist"]');

      return list ? tabsIn(list) : [];
    };

    /** Which way a move from one tab to another goes, by their places in the list. */
    const directionOf = (from: string | null, to: string | null): TabsDirection => {
      const values = tabsNow().map((tab) => tab.dataset['value']);
      const start = from === null ? -1 : values.indexOf(from);
      const end = to === null ? -1 : values.indexOf(to);

      // From or to a tab that isn't there is no way at all.
      if (start < 0 || end < 0) {
        return 'none';
      }

      const forward = end > start;

      if (latest.current.orientation === 'vertical') {
        return forward ? 'down' : 'up';
      }

      return forward ? 'right' : 'left';
    };

    const settle = (next: string | null) => {
      const current = store.get();
      const stop = stopAmong(listed(tabsNow()), next);

      if (current.value !== next) {
        store.set({ value: next, direction: directionOf(current.value, next), stop });
      } else if (current.stop !== stop) {
        store.set({ ...current, stop });
      }
    };

    const select = (next: string | null, reason: TabsChangeReason, event: Event | undefined) => {
      if (store.get().value === next) {
        return false;
      }

      const details = createChange(reason, event);

      latest.current.onValueChange?.(next as Value | null, details);

      if (details.isCanceled) {
        return false;
      }

      if (!latest.current.controlled) {
        awaited = null;
        settle(next);
      }

      return true;
    };

    const check = () => {
      const tabs = listed(tabsNow());

      if (tabs.length === 0) {
        return;
      }

      const { value: current } = store.get();
      const next = latest.current.controlled
        ? current
        : valueAmong(tabs, current, { awaited, initial });
      const arrived = tabs.some((tab) => tab.value === awaited);
      // The first tab, and a `defaultValue`'s as it comes, are where the tabs start, not a change.
      const silent = next === current || initial || arrived;

      initial = false;

      if (arrived) {
        awaited = null;
      }

      if (silent) {
        settle(next);
      } else if (!select(next, 'item-removed', undefined)) {
        settle(current);
      }
    };

    // Once for all the tabs of a commit, when the ones it removed have left the page: a tab's
    // cleanup runs before that. A microtask still comes before the paint.
    const tabsChanged = () => {
      if (due) {
        return;
      }

      due = true;

      queueMicrotask(() => {
        due = false;
        check();
      });
    };

    return { select, settle, tabsChanged };
  });

  // A controlled value reaches the parts through the store, with the way it moved.
  useLayoutEffect(() => {
    if (value !== undefined) {
      base.settle(value);
    }
  }, [base, value]);

  const context = useMemo<TabsContextValue>(
    () => ({
      store,
      id,
      orientation,
      activation,
      loop,
      keepMounted: hiddenUntilFound,
      hiddenUntilFound,
      select: base.select,
      tabsChanged: base.tabsChanged,
    }),
    [store, id, orientation, activation, loop, hiddenUntilFound, base],
  );

  useLayoutEffect(() => {
    if (!controller) {
      return undefined;
    }

    const given = controller;

    targets.set(given, {
      store,
      select: base.select,
      focus() {
        const list = root.current?.querySelector<HTMLElement>('[role="tablist"]');
        const tabs = list ? tabsIn(list) : [];

        (tabs.find((tab) => tab.tabIndex === 0) ?? tabs[0])?.focus();
      },
    });

    return () => {
      targets.delete(given);
    };
  }, [controller, store, base]);

  // The root reads the selection only for what is a function of its state.
  const reads = [render, props.className, props.style, props.children].some(
    (given) => typeof given === 'function',
  );

  const selection = useStore(store, (current) => (reads ? current : null)) ?? store.get();

  const state: TabsState<Value> = {
    value: selection.value as Value | null,
    orientation,
    direction: selection.direction,
  };

  return (
    <TabsContext value={context}>
      <TabsLookContext value={look}>
        {renderElement(
          'div',
          {
            ref: root,
            'data-slot': 'tabs',
            'data-orientation': orientation,
            ...look,
            ...props,
          },
          render,
          state,
        )}
      </TabsLookContext>
    </TabsContext>
  );
}

/**
 * What a screen reader calls the list before its tabs ("Test sections, tab list"): the page's
 * heading by `aria-labelledby`, or `aria-label`. One of them is required.
 */
export type TabsListName = { 'aria-label': string } | { 'aria-labelledby': string };

type TabsListState = { orientation: TabsOrientation };

export type TabsListProps = Loose<PartProps<'div', TabsListState>> &
  TabsListName & {
    /** The mark of the chosen tab (a line, a raised segment), after the tabs; `false` for none. */
    indicator?: boolean | undefined;
  };

const nextKeys = { horizontal: 'ArrowRight', vertical: 'ArrowDown' } as const;

const previousKeys = { horizontal: 'ArrowLeft', vertical: 'ArrowUp' } as const;

export function TabsList({
  indicator = true,
  render,
  children,
  onKeyDown,
  ...props
}: TabsListProps) {
  const tabs = useTabs('TabsList');
  const look = useTabsLook();
  const state: TabsListState = { orientation: tabs.orientation };

  const key = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);

    const list = event.currentTarget;
    const from = (event.target as HTMLElement).closest<HTMLElement>('[role="tab"]');

    if (event.defaultPrevented || !from || from.closest('[role="tablist"]') !== list) {
      return;
    }

    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }

    // Tabs the page hides (`display: none`, a closed details) are skipped.
    const all = tabsIn(list).filter((tab) => tab.getClientRects().length > 0);
    const at = all.indexOf(from);
    const backwards = getComputedStyle(list).direction === 'rtl';
    let next: string = nextKeys[tabs.orientation];
    let previous: string = previousKeys[tabs.orientation];

    if (backwards && tabs.orientation === 'horizontal') {
      [next, previous] = [previous, next];
    }

    let to: number | null = null;

    if (event.key === next) {
      to = at + 1 < all.length || !tabs.loop ? Math.min(at + 1, all.length - 1) : 0;
    } else if (event.key === previous) {
      to = at > 0 || !tabs.loop ? Math.max(at - 1, 0) : all.length - 1;
    } else if (event.key === 'Home') {
      to = 0;
    } else if (event.key === 'End') {
      to = all.length - 1;
    }

    const target = to === null ? undefined : all[to];

    if (!target) {
      return;
    }

    event.preventDefault();
    target.focus();

    const value = target.dataset['value'];

    if (tabs.activation === 'automatic' && value !== undefined && !target.dataset['disabled']) {
      tabs.select(value, 'list-navigation', event.nativeEvent);
    }
  };

  // The name is one of the list's own props: it's handed on as given.
  return renderElement(
    'div',
    {
      role: 'tablist',
      'aria-orientation': tabs.orientation,
      'data-orientation': tabs.orientation,
      'data-slot': 'tabs-list',
      'data-variant': look['data-variant'],
      ...props,
      onKeyDown: key,
      children: (current: TabsListState) => (
        <>
          {typeof children === 'function' ? children(current) : children}
          {indicator ? <TabsIndicator /> : null}
        </>
      ),
    },
    render,
    state,
  );
}

export type TabsTabProps = Loose<Omit<PartProps<'button', TabsTabState>, 'value'>> & {
  /** Names the tab, and pairs it with the panel of the same value. */
  value: string;
  /** Focusable, but never selected. */
  disabled?: boolean | undefined;
};

export function TabsTab({ value, disabled = false, render, onClick, ...props }: TabsTabProps) {
  const tabs = useTabs('TabsTab');
  const look = useTabsLook();
  const selected = useStore(tabs.store, (current) => current.value === value);
  // The tab stop is the selected tab's, or another's while that one isn't in the list.
  const stop = useStore(tabs.store, (current) => current.stop === value);
  const ids = idsOf(tabs.id, value);
  const state: TabsTabState = { selected, disabled };
  const { tabsChanged } = tabs;

  // As the tab comes and leaves, and as its value or `disabled` does: the root reads both from the page.
  useLayoutEffect(() => {
    tabsChanged();

    return tabsChanged;
  }, [tabsChanged, value, disabled]);

  const press = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);

    if (!event.defaultPrevented && !disabled) {
      tabs.select(value, 'item-press', event.nativeEvent);
    }
  };

  return renderElement(
    'button',
    {
      type: 'button',
      role: 'tab',
      id: ids.tab,
      'aria-controls': ids.panel,
      'aria-selected': selected,
      'aria-disabled': disabled ? 'true' : undefined,
      tabIndex: selected || stop ? 0 : -1,
      'data-value': value,
      'data-selected': selected ? '' : undefined,
      'data-disabled': disabled ? '' : undefined,
      'data-orientation': tabs.orientation,
      'data-slot': 'tabs-tab',
      ...look,
      ...props,
      onClick: press,
    },
    render,
    state,
  );
}

/** The line under the tabs, holding the list and, optionally, a TabsEnd. */
export function TabsBar(props: ComponentProps<'div'>) {
  return <div data-slot="tabs-bar" {...props} />;
}

/** The end of the TabsBar: something about the whole page, such as a view switch. */
export function TabsEnd(props: ComponentProps<'div'>) {
  return <div data-slot="tabs-end" {...props} />;
}

/** A count after the tab's label ("Answers 12"), muted in either state. */
export function TabsTabCount(props: ComponentProps<'span'>) {
  return <span data-slot="tabs-tab-count" {...props} />;
}

const boxNames = ['left', 'right', 'top', 'bottom', 'width', 'height'] as const;

type IndicatorState = { orientation: TabsOrientation; direction: TabsDirection };

/**
 * Follows the selected tab: its box in the list, as `--active-tab-left`, `-top`, `-width`,
 * `-height` (and `-right`, `-bottom`), measured again as the list or the tab changes size.
 * `data-activation-direction` is the way the last selection moved, `none` before any.
 */
export function TabsIndicator({ render, ...props }: Loose<PartProps<'span', IndicatorState>>) {
  const tabs = useTabs('TabsIndicator');
  const look = useTabsLook();
  const selection = useStore(tabs.store, (current) => current);
  const [indicator, setIndicator] = useState<HTMLElement | null>(null);
  const state: IndicatorState = { orientation: tabs.orientation, direction: selection.direction };

  useLayoutEffect(() => {
    const list = indicator?.closest<HTMLElement>('[role="tablist"]');

    if (!indicator || !list) {
      return undefined;
    }

    const measure = () => {
      const tab = tabsIn(list).find((each) => each.dataset['value'] === selection.value);

      if (!tab) {
        for (const name of boxNames) {
          indicator.style.removeProperty(`--active-tab-${name}`);
        }

        indicator.removeAttribute('data-visible');

        return;
      }

      const outer = list.getBoundingClientRect();
      const inner = tab.getBoundingClientRect();
      const left = inner.left - outer.left - list.clientLeft + list.scrollLeft;
      const top = inner.top - outer.top - list.clientTop + list.scrollTop;

      const box = {
        left,
        top,
        width: inner.width,
        height: inner.height,
        right: list.clientWidth - left - inner.width,
        bottom: list.clientHeight - top - inner.height,
      };

      for (const name of boxNames) {
        indicator.style.setProperty(`--active-tab-${name}`, `${box[name]}px`);
      }

      indicator.setAttribute('data-visible', '');
    };

    measure();

    const observer = new ResizeObserver(measure);

    observer.observe(list);

    for (const tab of tabsIn(list)) {
      observer.observe(tab);
    }

    return () => observer.disconnect();
  }, [indicator, selection.value]);

  return renderElement(
    'span',
    mergeProps(
      {
        role: 'presentation',
        'data-orientation': tabs.orientation,
        'data-activation-direction': selection.direction,
        'data-variant': look['data-variant'],
        'data-slot': 'tabs-indicator',
        ...props,
      },
      { ref: setIndicator },
    ),
    render,
    state,
  );
}

export type TabsPanelProps = Loose<Omit<PartProps<'div', TabsTabState>, 'value'>> & {
  /** The value of the tab it belongs to. */
  value: string;
  /** Stays in the page, hidden, while its tab isn't selected. */
  keepMounted?: boolean | undefined;
  /** Stays findable while hidden: over the tabs'. */
  hiddenUntilFound?: boolean | undefined;
};

const focusable =
  'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

export function TabsPanel({
  value,
  keepMounted,
  hiddenUntilFound,
  render,
  ...props
}: TabsPanelProps) {
  const tabs = useTabs('TabsPanel');
  const selected = useStore(tabs.store, (current) => current.value === value);
  const ids = idsOf(tabs.id, value);
  const [panel, setPanel] = useState<HTMLDivElement | null>(null);
  const findable = hiddenUntilFound ?? tabs.hiddenUntilFound;
  const kept = findable || (keepMounted ?? tabs.keepMounted);
  // A panel that holds something focusable is reached through it, not as a stop of its own.
  const holdsFocus = !!panel?.querySelector(focusable);

  // `hidden="until-found"` is set on the element: React writes `hidden` as a boolean.
  useLayoutEffect(() => {
    if (!panel || !findable) {
      return undefined;
    }

    if (selected) {
      panel.removeAttribute('hidden');
    } else {
      panel.setAttribute('hidden', 'until-found');
    }

    const found = (event: Event) => tabs.select(value, 'find-in-page', event);

    panel.addEventListener('beforematch', found);

    return () => panel.removeEventListener('beforematch', found);
  }, [panel, selected, findable, tabs, value]);

  if (!selected && !kept) {
    return null;
  }

  return renderElement(
    'div',
    mergeProps(
      {
        role: 'tabpanel',
        id: ids.panel,
        'aria-labelledby': ids.tab,
        tabIndex: holdsFocus ? undefined : 0,
        hidden: !selected && !findable ? true : undefined,
        'data-selected': selected ? '' : undefined,
        'data-orientation': tabs.orientation,
        'data-slot': 'tabs-panel',
        ...props,
      },
      { ref: setPanel },
    ),
    render,
    { selected, disabled: false },
  );
}
