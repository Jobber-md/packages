---
'@jobber-space/components': patch
---

An axis's type comes from its list in `<name>Variants`, so the two can't drift: `ButtonSize` is `(typeof buttonVariants.size)[number]`, and a prop that wrote its values by hand takes the type. New types for the props that had none: `BadgeSize`, `CardAlign`, `CardHeading`, `CommandTriggerVariant`, `DataListOrientation`, `DataListSize`, `IconTileRadius`, `IconTileSize`, `InputGroupSize`, `InputGroupSurface`, `ProgressRingSize`, `ScrollFadeOrientation`, `SkeletonSurface`, `StatusOverflow`, `StatusPlacement`, `StatusSize`, `TableSize`, `TextLinkUnderline`. The fields' `size` lists are Input's (`ControlSize`), and Diagram's `tone` list is the kit's tones. Breaking: `Tone`, `ButtonVariant`, `BadgeVariant` and `IconTileVariant` are closed to the kit's own values; an app's own tone or look in CSS (`[data-tone='brand']`) still works on its own elements, but a prop no longer takes it.
