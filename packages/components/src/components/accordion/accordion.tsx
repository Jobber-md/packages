'use client';

import * as Sdk from '@ui-sdk/react/accordion';
import { ChevronDownIcon } from 'lucide-react';
import { createContext, use } from 'react';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';

import { accordionStyles } from './accordion.styles.js';

// Its controller, ui-sdk's: opens and closes its items from outside.
export { createAccordionController } from '@ui-sdk/react/accordion';
export type { AccordionController } from '@ui-sdk/react/accordion';

const styles = accordionStyles();

/**
 * On ui-sdk: the same parts. One item open at a time unless `multiple`; the value is
 * always an array of the open items' values (an item without `value` gets an id). The
 * trigger stands in its header, an `h3` (`level` for another), and draws its chevron; the
 * panel wraps its children in a padded div, since its height is measured.
 *
 * ```tsx
 * <Accordion>
 *   <AccordionItem value="score">
 *     <AccordionTrigger>Passing score</AccordionTrigger>
 *     <AccordionPanel>…</AccordionPanel>
 *   </AccordionItem>
 * </Accordion>
 * ```
 */
export function Accordion<Value extends string = string>({
  className,
  ...props
}: ComponentProps<typeof Sdk.Accordion<Value>>) {
  return (
    <Sdk.Accordion<Value> className={mergeClass(styles.root(), className)} {...defined(props)} />
  );
}

export function AccordionItem({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.AccordionItem>>) {
  return <Sdk.AccordionItem className={mergeClass(styles.item(), className)} {...defined(props)} />;
}

/** Set by AccordionHeader: a trigger inside it doesn't draw a header of its own. */
const InHeaderContext = createContext(false);

/**
 * The heading around a trigger, for one with more than the trigger in it or an element of its
 * own (`render`); a trigger without it draws its own.
 */
export function AccordionHeader({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.AccordionHeader>>) {
  return (
    <InHeaderContext value>
      <Sdk.AccordionHeader className={mergeClass(styles.header(), className)} {...defined(props)} />
    </InHeaderContext>
  );
}

export type AccordionTriggerProps = Loose<ComponentProps<typeof Sdk.AccordionTrigger>> & {
  /** The level of the heading it stands in, when it draws its own: 3 by default. */
  level?: 2 | 3 | 4 | 5 | 6 | undefined;
};

/** Opens and closes its item, with a chevron; it stands in a heading of its own unless in one. */
export function AccordionTrigger({ level, className, children, ...props }: AccordionTriggerProps) {
  const inHeader = use(InHeaderContext);

  const trigger = (
    <Sdk.AccordionTrigger className={mergeClass(styles.trigger(), className)} {...defined(props)}>
      {(state) => (
        <>
          {typeof children === 'function' ? children(state) : children}
          <ChevronDownIcon aria-hidden className={styles.icon()} />
        </>
      )}
    </Sdk.AccordionTrigger>
  );

  if (inHeader) {
    return trigger;
  }

  const Heading = `h${level ?? 3}` as const;

  return <AccordionHeader render={<Heading />}>{trigger}</AccordionHeader>;
}

export function AccordionPanel({
  className,
  children,
  ...props
}: Loose<ComponentProps<typeof Sdk.AccordionPanel>>) {
  return (
    <Sdk.AccordionPanel className={mergeClass(styles.panel(), className)} {...defined(props)}>
      {(state) => (
        <div className={styles.content()}>
          {typeof children === 'function' ? children(state) : children}
        </div>
      )}
    </Sdk.AccordionPanel>
  );
}
