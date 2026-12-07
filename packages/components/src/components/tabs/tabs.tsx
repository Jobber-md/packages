'use client';

import * as Sdk from '@ui-sdk/react/tabs';
import { createContext, use } from 'react';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { cn, mergeClass } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';
import { variantCache } from '#/utils/variant-cache.js';

import { tabsStyles } from './tabs.styles.js';

// Its controller, ui-sdk's: selects a tab from outside.
export { createTabsController } from '@ui-sdk/react/tabs';
export type { TabsController } from '@ui-sdk/react/tabs';

/** One look's styles, made once and kept, so the root's re-render doesn't re-render its parts. */
const lookOf = variantCache(tabsStyles);

const TabsLookContext = createContext(lookOf());

function useTabsStyles() {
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
  className,
  ...props
}: ComponentProps<typeof Sdk.Tabs<Value>> & {
  variant?: VariantProps<typeof tabsStyles>['variant'];
  /** The tabs' height and type: md (the default) or sm. */
  size?: VariantProps<typeof tabsStyles>['size'];
}) {
  const styles = lookOf({ variant, size });

  return (
    <TabsLookContext value={styles}>
      <Sdk.Tabs<Value> className={mergeClass(styles.root(), className)} {...defined(props)} />
    </TabsLookContext>
  );
}

/**
 * What a screen reader calls the list before its tabs ("Test sections, tab list"): the page's
 * heading by `aria-labelledby`, or `aria-label`. One of them is required.
 */
export type TabsListName = { 'aria-label': string } | { 'aria-labelledby': string };

export type TabsListProps = Loose<ComponentProps<typeof Sdk.TabsList>> &
  TabsListName & {
    /** The mark of the chosen tab (a line, a raised segment), after the tabs; `false` for none. */
    indicator?: boolean | undefined;
  };

export function TabsList({ indicator = true, className, children, ...props }: TabsListProps) {
  const styles = useTabsStyles();

  // The name is one of the list's own props: `defined` takes them as the part's.
  return (
    <Sdk.TabsList
      className={mergeClass(styles.list(), className)}
      {...defined<ComponentProps<typeof Sdk.TabsList>>(props)}
    >
      {(state) => (
        <>
          {typeof children === 'function' ? children(state) : children}
          {indicator ? <TabsIndicator /> : null}
        </>
      )}
    </Sdk.TabsList>
  );
}

export function TabsTab({ className, ...props }: Loose<ComponentProps<typeof Sdk.TabsTab>>) {
  const styles = useTabsStyles();

  return <Sdk.TabsTab className={mergeClass(styles.tab(), className)} {...defined(props)} />;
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
export function TabsIndicator({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.TabsIndicator>>) {
  const styles = useTabsStyles();

  return (
    <Sdk.TabsIndicator className={mergeClass(styles.indicator(), className)} {...defined(props)} />
  );
}

export function TabsPanel({ className, ...props }: Loose<ComponentProps<typeof Sdk.TabsPanel>>) {
  const styles = useTabsStyles();

  return <Sdk.TabsPanel className={mergeClass(styles.panel(), className)} {...defined(props)} />;
}
