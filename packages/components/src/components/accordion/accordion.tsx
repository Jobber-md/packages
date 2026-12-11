'use client';

import * as Headless from '@ui-sdk/react/accordion';
import { ChevronDownIcon } from 'lucide-react';
import { createContext, use } from 'react';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';

// Its controller, ui-sdk's: opens and closes its items from outside.
export { createAccordionController } from '@ui-sdk/react/accordion';
export type { AccordionController } from '@ui-sdk/react/accordion';

/**
 * On ui-sdk: the same parts. One item open at a time unless `multiple`; the value is
 * always an array of the open items' values (an item without `value` gets an id). The
 * trigger stands in its header, an `h3` (`level` for another), and draws its chevron; the
 * panel wraps its children in a padded div, since its height is measured. Its look is CSS
 * (accordion.css), by ui-sdk's slots and states.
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
export function Accordion<Value extends string = string>(
  props: Loose<ComponentProps<typeof Headless.Accordion<Value>>>,
) {
  return <Headless.Accordion<Value> {...defined(props)} />;
}

export function AccordionItem(props: Loose<ComponentProps<typeof Headless.AccordionItem>>) {
  return <Headless.AccordionItem {...defined(props)} />;
}

/** Set by AccordionHeader: a trigger inside it doesn't draw a header of its own. */
const InHeaderContext = createContext(false);

/**
 * The heading around a trigger, for one with more than the trigger in it or an element of its
 * own (`render`); a trigger without it draws its own.
 */
export function AccordionHeader(props: Loose<ComponentProps<typeof Headless.AccordionHeader>>) {
  return (
    <InHeaderContext value>
      <Headless.AccordionHeader {...defined(props)} />
    </InHeaderContext>
  );
}

export type AccordionTriggerProps = Loose<ComponentProps<typeof Headless.AccordionTrigger>> & {
  /** The level of the heading it stands in, when it draws its own: 3 by default. */
  level?: 2 | 3 | 4 | 5 | 6 | undefined;
};

/** Opens and closes its item, with a chevron; it stands in a heading of its own unless in one. */
export function AccordionTrigger({ level, children, ...props }: AccordionTriggerProps) {
  const inHeader = use(InHeaderContext);

  const trigger = (
    <Headless.AccordionTrigger {...defined(props)}>
      {(state) => (
        <>
          {typeof children === 'function' ? children(state) : children}
          <ChevronDownIcon data-slot="accordion-icon" aria-hidden />
        </>
      )}
    </Headless.AccordionTrigger>
  );

  if (inHeader) {
    return trigger;
  }

  const Heading = `h${level ?? 3}` as const;

  return <AccordionHeader render={<Heading />}>{trigger}</AccordionHeader>;
}

export function AccordionPanel({
  children,
  ...props
}: Loose<ComponentProps<typeof Headless.AccordionPanel>>) {
  return (
    <Headless.AccordionPanel {...defined(props)}>
      {(state) => (
        <div data-slot="accordion-content">
          {typeof children === 'function' ? children(state) : children}
        </div>
      )}
    </Headless.AccordionPanel>
  );
}
