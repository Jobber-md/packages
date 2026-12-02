'use client';

import * as Sdk from '@ui-sdk/react/tabs';
import { createContext, use } from 'react';
import type { ComponentProps } from 'react';

import { cn, mergeClass } from '#/utils/cn.js';

import { tabsStyles } from './tabs.styles.js';

/*
 * On ui-sdk. The variant goes on the root; its parts read it from there. Page tabs are
 * the `line` variant in a TabsBar, which draws the line and keeps an end slot:
 *
 *   <Tabs variant="line" value={value} onValueChange={setValue}>
 *     <TabsBar>
 *       <TabsList aria-label="Answers by status">
 *         <TabsTab value="answers">Answers<TabsTabCount>12</TabsTabCount></TabsTab>
 *         <TabsIndicator />
 *       </TabsList>
 *       <TabsEnd>{viewSwitch}</TabsEnd>
 *     </TabsBar>
 *   </Tabs>
 *
 * A tab that is its own address (`?tab=…`) renders a link, and stays a tab:
 * `<TabsTab value="answers" render={<Link href="?tab=answers" />}>`. The selected tab
 * and its panel carry `data-selected`; `onValueChange` gets `null` only when nothing
 * is selected, which a value from our tabs never asks for.
 */

type TabsVariant = 'segmented' | 'line';

const TabsVariantContext = createContext<TabsVariant>('segmented');

const variants = {
  segmented: tabsStyles({ variant: 'segmented' }),
  line: tabsStyles({ variant: 'line' }),
};

function useTabsStyles() {
  return variants[use(TabsVariantContext)];
}

/** The root; `Value` is inferred from `value`, `defaultValue` or `onValueChange`. */
export function Tabs<Value extends string = string>({
  variant = 'segmented',
  className,
  ...props
}: ComponentProps<typeof Sdk.Tabs<Value>> & { variant?: TabsVariant }) {
  return (
    <TabsVariantContext value={variant}>
      <Sdk.Tabs<Value> className={mergeClass(variants[variant].root(), className)} {...props} />
    </TabsVariantContext>
  );
}

/**
 * What a screen reader calls the list before its tabs ("Test sections, tab list"): the page's
 * heading by `aria-labelledby`, or `aria-label`. One of them is required.
 */
export type TabsListName = { 'aria-label': string } | { 'aria-labelledby': string };

export function TabsList({
  className,
  ...props
}: ComponentProps<typeof Sdk.TabsList> & TabsListName) {
  const styles = useTabsStyles();

  return <Sdk.TabsList className={mergeClass(styles.list(), className)} {...props} />;
}

export function TabsTab({ className, ...props }: ComponentProps<typeof Sdk.TabsTab>) {
  const styles = useTabsStyles();

  return <Sdk.TabsTab className={mergeClass(styles.tab(), className)} {...props} />;
}

/** The line under the tabs, holding the list and, optionally, a TabsEnd. */
export function TabsBar({ className, ...props }: ComponentProps<'div'>) {
  const styles = useTabsStyles();

  return <div data-slot="tabs-bar" className={cn(styles.bar(), className)} {...props} />;
}

/** The end of the TabsBar: something about the whole page, such as a view switch. */
export function TabsEnd({ className, ...props }: ComponentProps<'div'>) {
  const styles = useTabsStyles();

  return <div data-slot="tabs-end" className={cn(styles.end(), className)} {...props} />;
}

/** A count after the tab's label ("Answers 12"), muted in either state. */
export function TabsTabCount({ className, ...props }: ComponentProps<'span'>) {
  const styles = useTabsStyles();

  return (
    <span data-slot="tabs-tab-count" className={cn(styles.tabCount(), className)} {...props} />
  );
}

/** Follows the selected tab, from the `--active-tab-*` variables ui-sdk measures. */
export function TabsIndicator({ className, ...props }: ComponentProps<typeof Sdk.TabsIndicator>) {
  const styles = useTabsStyles();

  return <Sdk.TabsIndicator className={mergeClass(styles.indicator(), className)} {...props} />;
}

export function TabsPanel({ className, ...props }: ComponentProps<typeof Sdk.TabsPanel>) {
  const styles = useTabsStyles();

  return <Sdk.TabsPanel className={mergeClass(styles.panel(), className)} {...props} />;
}
