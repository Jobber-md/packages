import type { ReactNode } from 'react';

import type { ControlValue, ControlValues, Controls } from './controls';

export const categories = {
  actions: 'Actions',
  inputs: 'Inputs',
  dates: 'Dates',
  display: 'Display',
  data: 'Data',
  feedback: 'Feedback',
  overlays: 'Overlays',
  layout: 'Layout',
  navigation: 'Navigation',
  email: 'Email',
} as const;

export type Category = keyof typeof categories;

/** A component's page in the playground: what it is, its controls, and how it renders with them. */
export interface Story<C extends Controls> {
  slug: string;
  name: string;
  category: Category;
  about: string;
  /** The module the component comes from, for the import line: `@jobber-space/components/button`. */
  module: string;
  /** What the import line names: `Button`, or `Card, CardHeader, CardTitle`. */
  imports: string;
  /** The JSX's parts from other modules, by module: DatePicker's box inside a DateRangePicker. */
  alsoImports?: Readonly<Record<string, string>>;
  controls: C;
  render: (values: ControlValues<C>) => ReactNode;
  /** The JSX for the values; `attributes()` writes the props that differ from the first ones. */
  code: (values: ControlValues<C>) => string;
  /** A stage that isn't the page's surface: the brand's strip for chips on it. */
  stage?: (values: ControlValues<C>) => 'surface' | 'brand';
  /** A small component: the index's card shows it in every value of this control, if it has options. */
  compact?: keyof C & string;
}

/** A story with its values' types erased, so the catalog can list stories of any controls. */
export interface StoryEntry {
  slug: string;
  name: string;
  category: Category;
  about: string;
  module: string;
  imports: string;
  alsoImports?: Readonly<Record<string, string>>;
  controls: Controls;
  render: (values: Record<string, ControlValue | undefined>) => ReactNode;
  code: (values: Record<string, ControlValue | undefined>) => string;
  stage?: (values: Record<string, ControlValue | undefined>) => 'surface' | 'brand';
  compact?: string;
}

export function defineStory<const C extends Controls>(story: Story<C>): StoryEntry {
  // The values a page passes are its controls' (valuesFromParams), so the erasure is safe.
  return story as unknown as StoryEntry;
}
