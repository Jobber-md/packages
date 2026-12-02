'use client';

import * as Sdk from '@ui-sdk/react/accordion';
import { ChevronDownIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

import { mergeClass } from '#/utils/cn.js';

import { accordionStyles } from './accordion.styles.js';

const styles = accordionStyles();

/**
 * On ui-sdk: the same parts. One item open at a time unless `multiple`; the value is
 * always an array of the open items' values (an item without `value` gets an id). The
 * header is an `h3`; the trigger draws its chevron, and the panel wraps its children in a
 * padded div, since its height is measured.
 *
 * ```tsx
 * <Accordion>
 *   <AccordionItem value="score">
 *     <AccordionHeader><AccordionTrigger>Passing score</AccordionTrigger></AccordionHeader>
 *     <AccordionPanel>…</AccordionPanel>
 *   </AccordionItem>
 * </Accordion>
 * ```
 */
export function Accordion<Value extends string = string>({
  className,
  ...props
}: ComponentProps<typeof Sdk.Accordion<Value>>) {
  return <Sdk.Accordion<Value> className={mergeClass(styles.root(), className)} {...props} />;
}

export function AccordionItem({ className, ...props }: ComponentProps<typeof Sdk.AccordionItem>) {
  return <Sdk.AccordionItem className={mergeClass(styles.item(), className)} {...props} />;
}

export function AccordionHeader({
  className,
  ...props
}: ComponentProps<typeof Sdk.AccordionHeader>) {
  return <Sdk.AccordionHeader className={mergeClass(styles.header(), className)} {...props} />;
}

export function AccordionTrigger({
  className,
  children,
  ...props
}: ComponentProps<typeof Sdk.AccordionTrigger>) {
  return (
    <Sdk.AccordionTrigger className={mergeClass(styles.trigger(), className)} {...props}>
      {(state) => (
        <>
          {typeof children === 'function' ? children(state) : children}
          <ChevronDownIcon aria-hidden className={styles.icon()} />
        </>
      )}
    </Sdk.AccordionTrigger>
  );
}

export function AccordionPanel({
  className,
  children,
  ...props
}: ComponentProps<typeof Sdk.AccordionPanel>) {
  return (
    <Sdk.AccordionPanel className={mergeClass(styles.panel(), className)} {...props}>
      {(state) => (
        <div className={styles.content()}>
          {typeof children === 'function' ? children(state) : children}
        </div>
      )}
    </Sdk.AccordionPanel>
  );
}
