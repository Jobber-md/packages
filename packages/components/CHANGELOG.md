# @jobber-space/components

## 0.0.5

### Patch Changes

- 9bd3296: `@jobber-space/components/discard-changes`: asking before unsaved changes are lost, on the alert dialog's `createConfirm`. `useDiscardGuard(changed)` wraps a dialog's `onOpenChange`: with changes, Escape, a press outside, Cancel and the close button ask "Discard changes?" first, as a dialog stacked over the form. `useLeaveGuard(changed, { stays })` holds back a link to another page of the app until "Leave this page?" is answered, then follows it. Both ask with the browser's own question before a reload. `DiscardChangesDialog` is the question, its texts English props.
- ea1b1d8: `PhoneInput` (`@jobber-space/components/phone-input`): a phone number with its country on libphonenumber-js. The value is E.164, what shows is the national number grouped as its country writes it, with a mobile number of the country as the placeholder; the country is picked from a searchable list (by name, code or calling code) or read off a typed or pasted `+…`; a key that would make the number too long is refused, and leaving it with a number its country has none like marks it invalid (`onInvalidChange`). `Flag` (`@jobber-space/components/flag`): a country's flag from country-flag-icons, loaded in one chunk the first time a page shows one. `Select` gains `SelectInput` and `SelectEmpty` (a search over the list) and an `icon` on `SelectItem`; an `InputGroup` turns red with its input's `aria-invalid`.

## 0.0.4

### Patch Changes

- 6a6310c: `Carousel` (`@jobber-space/components/carousel`): slides a view at a time on ui-sdk's Carousel, which scroll natively and snap, so a finger, a trackpad and the wheel page them and a mouse drags them. `CarouselPrevious`, `CarouselNext`, `CarouselIndicators` (dots) and `CarouselPlayToggle` sit over the slides or in a row under them (`controls`); `effect="scale"` shrinks and dims slides as they leave; `loop`, `slidesPerPage`, vertical slides and rotation are ui-sdk's. How many slides show is `--carousel-per-view` on the root. Its texts are English props.
- 8e5c4ef: `ImageViewer` and `ImageViewerTrigger` (`@jobber-space/components/image-viewer`): images that open over the whole screen from their thumbnails, on ui-sdk's dialog. The image grows out of its thumbnail and shrinks back into it; arrows, ← → and a swipe step through a group with a counter; the zoom is ui-sdk's canvas viewport (buttons, + − 0, Ctrl or ⌘ with the wheel, a pinch, a double click). Its texts are English props.
- 862028c: Dependencies updated: `@ui-sdk/core` and `@ui-sdk/react` 0.1.0-beta.24 and `lucide-react` 1.87.0 (components and editor), `@babel/parser` 8.1.5 (i18n). lucide-react stays an exact version: an app on another one gets a second copy of the icons it uses.

## 0.0.3

No changes in this release.

## 0.0.2

### Patch Changes

- cb7a817: `ChipGroup`: `surface` gives way to `variant` (`outline`, the default, or `subtle`) and `tone` (`primary`, the default, or `neutral`). On the brand's strip, where `surface="brand"` was, write `variant="subtle" tone="primary"`. A pressed outlined chip with `primary` is filled with the primary, as a solid button, the focus ring stands outside on every chip (white inside an element with `data-surface="brand"`), and `ChipCount` has `data-slot="chip-count"`.
- cb7a817: `cn` keeps a background colour beside a background image of the theme: `bg-surface-brand bg-brand-glow` keeps both (it kept the glow alone), and `bg-brand-glow bg-none` merges to `bg-none`.
- e5275d3: `@jobber-space/components/color-picker` (new): `ColorPicker` on ui-sdk, with an area, channel sliders, a text input, channel inputs, an eyedropper and presets.
- cb7a817: `CommandTrigger` takes `variant`: `raised` (the default, as before) on a grey page or in the sidebar, `outline` with the field's frame in a white bar. A chip inside an element with `data-surface="brand"` (the brand's strip) takes the white focus ring.
- cb7a817: More containers take their padding and radius from a CSS variable a project may set, with the theme's value (and `--density` for the padding) as the default: `--popup-padding` (menu, select, combobox, autocomplete, command, navigation menu), `--popover-padding` now also for HoverCard and Tour, and `--toast-*`, `--alert-*`, `--empty-*`, `--table-*`, `--action-bar-*`, `--file-dropzone-*`, `--choice-card-*`, `--sidebar-radius` (and `--sidebar-padding`, now a setting), `--menubar-*`, `--drawer-padding`, `--calendar-padding`. With none set and `--density: 1`, nothing changes. The root README lists them.
- e84ff4a: `@jobber-space/components/contents`: a page's contents (`Contents`, `ContentsTitle`, `ContentsLink`), a link to each heading, the one being read marked with `aria-current="location"` as the page scrolls.
- ae9f07f: The build copies `theme.css`, `themes/` and `utilities/` to `dist/styles` even when the package sits under a folder with a dot in its path.
- cb7a817: The components' descriptions are JSDoc on their root parts, recipes and primitives, so an editor shows them on hover, with their examples as code.
- cb7a817: `LinkOverlayLink`'s focus ring around a card takes the card's radius, so it follows a project's `--card-radius`.
- f0a37d4: `lucide-react` 1.86.0 (from 1.85.0).
- 14c4911: `@jobber-space/components/number-field` is now `@jobber-space/components/number-input`, as in ui-sdk. `NumberField` → `NumberInput`, `NumberFieldInput` → `NumberInputControl`; `NumberFieldGroup`, `NumberFieldDecrement`, `NumberFieldIncrement`, `NumberFieldScrubArea` and `NumberFieldScrubAreaCursor` → the same with `NumberInput`. `@jobber-space/form/fields/number-field` and its `NumberField` keep their names.
- ca8d008: Six components that only one app's pages needed are gone from the kit: `@jobber-space/components/page-header` (`PageHeader` and its parts, `PageHeaderSkeleton`), `icon-stack` (`IconStack`), `page-columns` (`PageColumns`, `PageMain`, `PageAside`), `frame` (`Frame`, `FramePanel`), `gradient-mesh` (`GradientMesh`) and `canvas` (`Canvas` and its parts). An app that uses one keeps its own copy: copy the component's folder from the previous version (`src/components/<name>/` in the package) into the app, change the import to the app's own path, and turn the kit's `#/…` imports into `@jobber-space/components/…` (`cn`, `mergeClass` and `tv` from `@jobber-space/components/utils`, `TextSkeleton` from `@jobber-space/components/skeleton`; `Loose`, which the kit keeps to itself, comes along from `src/sdk/loose.ts` or is dropped).
  
  Their theme tokens go with them, so a copy that needs one declares it in the app's own CSS, from the previous `theme.css`: `bg-mesh-glow` (`--background-image-mesh-glow`), `animate-mesh-drift-1` to `-3` and their keyframes, `--bg-mesh-1` to `-3` with their `--_mesh-*` helpers (`GradientMesh`), and `@columns` (`--container-columns`) and `gap-section` (`--gap-section`) (`PageColumns`). The variables `--page-header-padding`, `--page-header-radius` and `--frame-radius` now belong to those copies. `--surface-page-brand` and `bg-brand-glow` stay in the theme.
- cb7a817: `@jobber-space/components/disabled-reason` is gone. A button that can't run now says why in a `Tooltip`; a menu item, with `MenuItem`'s new `disabledReason`. A button disabled with `focusableWhenDisabled` now keeps the pointer, so its tooltip opens on hover, and a tooltip wraps at 18rem. To move over:
  
  - `DisabledReason` + `DisabledReasonTrigger` + `DisabledReasonContent` → `<Tooltip type={disabled ? 'description' : 'label'}><TooltipTrigger render={<Button disabled={disabled} focusableWhenDisabled />}>…</TooltipTrigger>{disabled && <TooltipContent>{reason}</TooltipContent>}</Tooltip>`
  - `DisabledReasonLabel` (an icon button's label while it can run) → the same `TooltipContent`, its text `disabled ? reason : label`
  - `DisabledReason` around a `MenuItem` with `DisabledReasonText` → `<MenuItem disabled={disabled} disabledReason={reason}>`
- cb7a817: `@jobber-space/components/row-menu` is gone: a row's ⋯ is a `Menu`. `MenuSheetTitle` (new) is the sheet's heading, shown only when the menu opens as a bottom sheet. To move over:
  
  - `RowMenu` → `<Menu presentation="auto">`
  - `RowMenuTrigger` → `<MenuTrigger render={<IconButton variant="ghost" tone="neutral" size="sm" aria-label="…" />}><EllipsisIcon aria-hidden /></MenuTrigger>` (`variant="outline" size="md"` beside a list's main button)
  - `RowMenuContent` → `<MenuContent side="bottom" align="end">`
  - `RowMenuTitle` → `MenuSheetTitle`; `RowMenuItem`, `RowMenuLinkItem`, `RowMenuSeparator` → `MenuItem`, `MenuLinkItem`, `MenuSeparator`
- cb7a817: `SkipNav` says "Skip to content" by default; its children override it, for an app in another language.
- 1d6d8f4: `Tour` is now a primitive of the kit's own (`tour.core.ts`, on `definePrimitive`), rendered with ui-sdk's `createParts` and Popover: its props, parts and behaviour stay as they were. `useTourStep` is gone, as it read the step from a context that changed on every step: an app shows the progress and labels Next from its own step and count (`last = step + 1 === count`), which the tour keeps together with the step on screen while the next one is pending.
- 2d0e067: `@ui-sdk/core` and `@ui-sdk/react` 0.1.0-beta.23 (from beta.20), and `lucide-react` 1.85.0 (from 1.84.0).

## 0.0.1

### Patch Changes

- 804ec17: The first release: the components, the theme and the forms, from the monorepo where they were `@repo/ui` and `@repo/form`.
