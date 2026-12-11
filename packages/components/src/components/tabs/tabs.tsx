'use client';

import * as Headless from '@ui-sdk/react/tabs';
import { createContext, use } from 'react';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';

import { tabsVariants } from './tabs-variants.js';
import type { TabsSize, TabsVariant } from './tabs-variants.js';

// Its controller, ui-sdk's: selects a tab from outside.
export { createTabsController } from '@ui-sdk/react/tabs';
export type { TabsController } from '@ui-sdk/react/tabs';

type TabsLook = { 'data-variant': TabsVariant; 'data-size': TabsSize };

/*
 * Each look's attributes, made once at module level: the context's value is the same object for
 * the same look, so the root's re-render doesn't re-render its parts.
 */
const looks = new Map<string, TabsLook>(
  tabsVariants.variant.flatMap((variant) =>
    tabsVariants.size.map((size) => [
      `${variant} ${size}`,
      { 'data-variant': variant, 'data-size': size },
    ]),
  ),
);

const defaultLook: TabsLook = { 'data-variant': 'segmented', 'data-size': 'md' };

function lookOf(variant: TabsVariant = 'segmented', size: TabsSize = 'md'): TabsLook {
  return looks.get(`${variant} ${size}`) ?? defaultLook;
}

const TabsLookContext = createContext(lookOf());

function useTabsLook() {
  return use(TabsLookContext);
}

/**
 * The root; `Value` is inferred from `value`, `defaultValue` or `onValueChange`.
 *
 * On ui-sdk. The variant goes on the root; its parts read it from there. Page tabs are
 * the `line` variant in a TabsBar, which draws the line and keeps an end slot:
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
 * is selected, which a value from our tabs never asks for.
 */
export function Tabs<Value extends string = string>({
  variant,
  size,
  ...props
}: ComponentProps<typeof Headless.Tabs<Value>> & {
  variant?: TabsVariant | undefined;
  /** The tabs' height and type: md (the default) or sm. */
  size?: TabsSize | undefined;
}) {
  const look = lookOf(variant, size);

  return (
    <TabsLookContext value={look}>
      <Headless.Tabs<Value> {...look} {...defined(props)} />
    </TabsLookContext>
  );
}

/**
 * What a screen reader calls the list before its tabs ("Test sections, tab list"): the page's
 * heading by `aria-labelledby`, or `aria-label`. One of them is required.
 */
export type TabsListName = { 'aria-label': string } | { 'aria-labelledby': string };

export type TabsListProps = Loose<ComponentProps<typeof Headless.TabsList>> &
  TabsListName & {
    /** The mark of the chosen tab (a line, a raised segment), after the tabs; `false` for none. */
    indicator?: boolean | undefined;
  };

export function TabsList({ indicator = true, children, ...props }: TabsListProps) {
  const look = useTabsLook();

  // The name is one of the list's own props: `defined` takes them as the part's.
  return (
    <Headless.TabsList
      data-variant={look['data-variant']}
      {...defined<ComponentProps<typeof Headless.TabsList>>(props)}
    >
      {(state) => (
        <>
          {typeof children === 'function' ? children(state) : children}
          {indicator ? <TabsIndicator /> : null}
        </>
      )}
    </Headless.TabsList>
  );
}

export function TabsTab(props: Loose<ComponentProps<typeof Headless.TabsTab>>) {
  const look = useTabsLook();

  return <Headless.TabsTab {...look} {...defined(props)} />;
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

/** Follows the selected tab, from the `--active-tab-*` variables ui-sdk measures. */
export function TabsIndicator(props: Loose<ComponentProps<typeof Headless.TabsIndicator>>) {
  const look = useTabsLook();

  return <Headless.TabsIndicator data-variant={look['data-variant']} {...defined(props)} />;
}

export function TabsPanel(props: Loose<ComponentProps<typeof Headless.TabsPanel>>) {
  return <Headless.TabsPanel {...defined(props)} />;
}
