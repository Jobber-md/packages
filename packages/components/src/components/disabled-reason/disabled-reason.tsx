'use client';

import {
  Children,
  cloneElement,
  createContext,
  type ComponentProps,
  isValidElement,
  type ReactElement,
  type ReactNode,
  use,
  useId,
} from 'react';

import { Tooltip, TooltipContent, TooltipTrigger } from '#/components/tooltip/tooltip.js';
import { cn, mergeClass } from '#/utils/cn.js';

import { disabledReasonStyles } from './disabled-reason.styles.js';

/*
 * An action that can't run now, with the reason why, the same everywhere: it keeps its
 * own name ("Delete"), is disabled, and says what blocks it and what to do.
 *
 * A button: the reason is its tooltip, on hover and on keyboard focus (the button stays
 * focusable, aria-disabled), and its description for a screen reader: ui-sdk's tooltip is in
 * the page from the start and describes its trigger itself.
 *
 *   <DisabledReason disabled={!removable}>
 *     <DisabledReasonTrigger render={<Button tone="danger" />} onClick={remove}>
 *       <Trash2Icon aria-hidden />
 *       {t('delete')}
 *     </DisabledReasonTrigger>
 *     <DisabledReasonContent>{t('delete-blocked', { count })}</DisabledReasonContent>
 *   </DisabledReason>
 *
 * An icon button keeps its label as the tooltip while it can run: `DisabledReasonLabel`.
 *
 * A menu item (`MenuItem`, `RowMenuItem`): the reason is the item's second line, which a
 * touch screen shows too and which doesn't cover the next items; the item reads it as its
 * description. The item takes `disabled` from the root. An item with the reason as a
 * tooltip instead (`TooltipTrigger render={<MenuItem />}` and `DisabledReasonContent`) is
 * described by the tooltip.
 *
 *   <DisabledReason disabled={!removable}>
 *     <RowMenuItem tone="danger" onClick={remove}>
 *       <Trash2Icon aria-hidden />
 *       {t('delete')}
 *       <DisabledReasonText>{t('delete-blocked', { count })}</DisabledReasonText>
 *     </RowMenuItem>
 *   </DisabledReason>
 */

const styles = disabledReasonStyles();

interface DisabledReasonState {
  disabled: boolean;
  /** The reason's element, for the action's aria-describedby. */
  reasonId: string;
}

const DisabledReasonContext = createContext<DisabledReasonState | null>(null);

/** The root's state inside an action that reads it (`MenuItem`, `RowMenuItem`); `null` outside one. */
export function useDisabledReason() {
  return use(DisabledReasonContext);
}

/**
 * A menu item's aria-describedby while it is disabled and its reason is its second line (a
 * `DisabledReasonText` among its children); `undefined` otherwise, a tooltip describing it itself.
 */
export function disabledReasonDescribedBy(state: DisabledReasonState | null, children: ReactNode) {
  if (!state?.disabled) {
    return undefined;
  }

  const hasText = Children.toArray(children).some(
    (child) => isValidElement(child) && child.type === DisabledReasonText,
  );

  return hasText ? state.reasonId : undefined;
}

export interface DisabledReasonProps {
  /** The action can't run now; the reason shows. */
  disabled: boolean;
  children?: ReactNode | undefined;
}

export function DisabledReason({ disabled, children }: DisabledReasonProps) {
  const reasonId = useId();

  return (
    <DisabledReasonContext value={{ disabled, reasonId }}>
      {/* The reason describes the button; an icon button's label, while it can run, names it. */}
      <Tooltip type={disabled ? 'description' : 'label'}>{children}</Tooltip>
    </DisabledReasonContext>
  );
}

/** The props the root gives the button. */
interface DisabledButtonProps {
  disabled?: boolean | undefined;
  focusableWhenDisabled?: boolean | undefined;
}

export type DisabledReasonTriggerProps = Omit<
  ComponentProps<typeof TooltipTrigger>,
  'render' | 'disabled'
> & {
  /** The button itself, bare: `<Button tone="danger" />`, `<IconButton aria-label={…} />`. */
  render: ReactElement<DisabledButtonProps>;
};

/** The button: disabled and still focusable while the root is disabled, described by the reason. */
export function DisabledReasonTrigger({ render, className, ...props }: DisabledReasonTriggerProps) {
  const disabled = useDisabledReason()?.disabled ?? false;

  return (
    <TooltipTrigger
      className={mergeClass(styles.trigger(), className)}
      {...props}
      render={cloneElement(render, { disabled, focusableWhenDisabled: true })}
    />
  );
}

/** The reason as the button's tooltip, and its description; nothing while it can run. */
export function DisabledReasonContent({
  className,
  ...props
}: ComponentProps<typeof TooltipContent>) {
  const state = useDisabledReason();

  if (!state?.disabled) {
    return null;
  }

  return <TooltipContent className={mergeClass(styles.popup(), className)} {...props} />;
}

/** An icon button's label as its tooltip while it can run; nothing while it can't. */
export function DisabledReasonLabel(props: ComponentProps<typeof TooltipContent>) {
  const state = useDisabledReason();

  return state?.disabled ? null : <TooltipContent {...props} />;
}

/** The reason as a menu item's second line; nothing while it can run. */
export function DisabledReasonText({ className, ...props }: ComponentProps<'span'>) {
  const state = useDisabledReason();

  if (!state?.disabled) {
    return null;
  }

  // The item's description, not part of its name: it reads "Delete", then why not.
  return (
    <span
      data-slot="disabled-reason-text"
      id={state.reasonId}
      aria-hidden
      className={cn(styles.text(), className)}
      {...props}
    />
  );
}
