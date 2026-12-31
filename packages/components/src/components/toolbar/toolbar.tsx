'use client';

import * as Headless from '@ui-sdk/react/toolbar';
import type { ComponentProps } from 'react';

import { withLook } from '#/sdk/look.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import type { Look } from '#/variants/variant-of.js';

// Its controller, ui-sdk's: moves the focus among its items from outside.
export { createToolbarController } from '@ui-sdk/react/toolbar';
export type { ToolbarController } from '@ui-sdk/react/toolbar';

/**
 * On ui-sdk: one tab stop, arrow keys between the items. Toggles and toggle groups inside
 * join it by themselves; menu and select triggers join through ToolbarButton's `render`. Its
 * look is the app's CSS, so a `className` of the app's sits above it.
 */
export function Toolbar(props: Loose<ComponentProps<typeof Headless.Toolbar>> & Look<'toolbar'>) {
  return <Headless.Toolbar {...defined(withLook('toolbar', props))} />;
}

/**
 * A button of the toolbar. A trigger joins through its `render`
 * (`<ToolbarButton render={<MenuTrigger />} />`): the element is then the trigger's, with the
 * trigger's slot, and `data-toolbar-button` keeps the toolbar's look on it.
 */
export function ToolbarButton(props: Loose<ComponentProps<typeof Headless.ToolbarButton>>) {
  return <Headless.ToolbarButton data-toolbar-button="" {...defined(props)} />;
}

export function ToolbarLink(props: Loose<ComponentProps<typeof Headless.ToolbarLink>>) {
  return <Headless.ToolbarLink {...defined(props)} />;
}

/** Across the toolbar: a vertical line in a horizontal toolbar, and the reverse. */
export function ToolbarSeparator(props: Loose<ComponentProps<typeof Headless.ToolbarSeparator>>) {
  return <Headless.ToolbarSeparator {...defined(props)} />;
}

export function ToolbarGroup(props: Loose<ComponentProps<typeof Headless.ToolbarGroup>>) {
  return <Headless.ToolbarGroup {...defined(props)} />;
}

export function ToolbarInput(props: Loose<ComponentProps<typeof Headless.ToolbarInput>>) {
  return <Headless.ToolbarInput {...defined(props)} />;
}
