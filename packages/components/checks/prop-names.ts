/*
 * The names of the props an app can't name an axis by (`src/check-variants/prop-names.ts`), held to the
 * parts' own types: every part that takes a look, and every prop of it that is written in lower case, as
 * an axis is. A component's look goes on `<svg>` in two of them, whose hundreds of attributes are left out.
 */
import type { HTMLAttributes } from 'react';

import type { propNames } from '../dist/check-variants/prop-names.js';

// Whole modules, for every part in them: a named import would be a name for each.
/* oxlint-disable typescript/consistent-type-imports */
type Entries =
  | typeof import('@jobber-space/components/accordion')
  | typeof import('@jobber-space/components/action-bar')
  | typeof import('@jobber-space/components/alert')
  | typeof import('@jobber-space/components/alert-dialog')
  | typeof import('@jobber-space/components/audio-player')
  | typeof import('@jobber-space/components/autocomplete')
  | typeof import('@jobber-space/components/avatar')
  | typeof import('@jobber-space/components/badge')
  | typeof import('@jobber-space/components/breadcrumb')
  | typeof import('@jobber-space/components/button')
  | typeof import('@jobber-space/components/calendar')
  | typeof import('@jobber-space/components/card')
  | typeof import('@jobber-space/components/carousel')
  | typeof import('@jobber-space/components/chart')
  | typeof import('@jobber-space/components/chart-bar')
  | typeof import('@jobber-space/components/chart-column')
  | typeof import('@jobber-space/components/checkbox')
  | typeof import('@jobber-space/components/checkbox-group')
  | typeof import('@jobber-space/components/chip')
  | typeof import('@jobber-space/components/choice-card')
  | typeof import('@jobber-space/components/code-block')
  | typeof import('@jobber-space/components/collapsible')
  | typeof import('@jobber-space/components/color-picker')
  | typeof import('@jobber-space/components/combobox')
  | typeof import('@jobber-space/components/command')
  | typeof import('@jobber-space/components/command-trigger')
  | typeof import('@jobber-space/components/contents')
  | typeof import('@jobber-space/components/data-list')
  | typeof import('@jobber-space/components/date-input')
  | typeof import('@jobber-space/components/date-picker')
  | typeof import('@jobber-space/components/date-range-picker')
  | typeof import('@jobber-space/components/date-time-picker')
  | typeof import('@jobber-space/components/diagram')
  | typeof import('@jobber-space/components/dialog')
  | typeof import('@jobber-space/components/discard-changes')
  | typeof import('@jobber-space/components/drawer')
  | typeof import('@jobber-space/components/empty')
  | typeof import('@jobber-space/components/field')
  | typeof import('@jobber-space/components/fieldset')
  | typeof import('@jobber-space/components/file-dropzone')
  | typeof import('@jobber-space/components/flag')
  | typeof import('@jobber-space/components/form')
  | typeof import('@jobber-space/components/hover-card')
  | typeof import('@jobber-space/components/icon-tile')
  | typeof import('@jobber-space/components/image-cropper')
  | typeof import('@jobber-space/components/image-viewer')
  | typeof import('@jobber-space/components/input')
  | typeof import('@jobber-space/components/input-group')
  | typeof import('@jobber-space/components/kbd')
  | typeof import('@jobber-space/components/link-overlay')
  | typeof import('@jobber-space/components/menu')
  | typeof import('@jobber-space/components/menubar')
  | typeof import('@jobber-space/components/message')
  | typeof import('@jobber-space/components/meter')
  | typeof import('@jobber-space/components/navigation-menu')
  | typeof import('@jobber-space/components/number-input')
  | typeof import('@jobber-space/components/otp-input')
  | typeof import('@jobber-space/components/pagination')
  | typeof import('@jobber-space/components/password-input')
  | typeof import('@jobber-space/components/phone-input')
  | typeof import('@jobber-space/components/popover')
  | typeof import('@jobber-space/components/progress')
  | typeof import('@jobber-space/components/progress-ring')
  | typeof import('@jobber-space/components/radio')
  | typeof import('@jobber-space/components/radio-group')
  | typeof import('@jobber-space/components/row-list')
  | typeof import('@jobber-space/components/scroll-area')
  | typeof import('@jobber-space/components/scroll-fade')
  | typeof import('@jobber-space/components/segmented-control')
  | typeof import('@jobber-space/components/select')
  | typeof import('@jobber-space/components/separator')
  | typeof import('@jobber-space/components/sidebar')
  | typeof import('@jobber-space/components/skeleton')
  | typeof import('@jobber-space/components/skip-nav')
  | typeof import('@jobber-space/components/slider')
  | typeof import('@jobber-space/components/sortable')
  | typeof import('@jobber-space/components/status')
  | typeof import('@jobber-space/components/stepper')
  | typeof import('@jobber-space/components/switch')
  | typeof import('@jobber-space/components/table')
  | typeof import('@jobber-space/components/tabs')
  | typeof import('@jobber-space/components/text-link')
  | typeof import('@jobber-space/components/textarea')
  | typeof import('@jobber-space/components/time-input')
  | typeof import('@jobber-space/components/toast')
  | typeof import('@jobber-space/components/toggle')
  | typeof import('@jobber-space/components/toggle-group')
  | typeof import('@jobber-space/components/toolbar')
  | typeof import('@jobber-space/components/tooltip')
  | typeof import('@jobber-space/components/tour')
  | typeof import('@jobber-space/components/tree');

/* oxlint-enable typescript/consistent-type-imports */

/**
 * Each part's props, where they are some part's with a look: it has the axis the invented app of
 * `variants.tsx` names for every part, `tone`. One drawn as an SVG's shape is left out (a DiagramEdge).
 */
type PropsOf<Entry> = Entry extends unknown
  ? {
      [Name in keyof Entry]: Name extends Capitalize<Name & string>
        ? Entry[Name] extends (props: infer Props, ...rest: never[]) => unknown
          ? 'tone' extends keyof Props
            ? 'strokeWidth' extends keyof Props
              ? never
              : Props
            : never
          : never
        : never;
    }[keyof Entry]
  : never;

type KeyOf<Props> = Props extends unknown ? keyof Props : never;

/** A name an axis could have: in lower case, and one word, as no prop of React's has a hyphen but `aria-*`. */
type AxisLike<Name> = Name extends `${string}-${string}`
  ? never
  : Name extends string
    ? Name extends Lowercase<Name>
      ? Name
      : never
    : never;

/** The axes of the invented app's in `variants.tsx`, and `size` and `layout`, some part's own prop (an Input's in HTML). */
type Axes = 'variant' | 'tone' | 'size' | 'layout' | 'rule' | 'wear' | 'corner' | 'background';

/** A table's from before CSS, which an app may take for a look of its own. */
type Obsolete = 'bgcolor' | 'border' | 'frame' | 'rules' | 'summary';

type Taken = Exclude<
  AxisLike<KeyOf<PropsOf<Entries>> | keyof HTMLAttributes<HTMLElement> | 'key' | 'ref'>,
  Axes | Obsolete
>;

type Listed = (typeof propNames)[number];

type None<Name extends never> = Name;

/** An error names one the list hasn't and a part takes, then one it has and none does. */
export type Held = [None<Exclude<Taken, Listed>>, None<Exclude<Listed, Taken>>];
