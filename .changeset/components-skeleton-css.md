---
'@jobber-space/components': patch
---

Skeleton and every skeleton of the kit (TextSkeleton, ControlSkeleton, BadgeSkeleton, ButtonSkeleton,
IconButtonSkeleton, AvatarSkeleton, RowSkeleton), Spinner, Kbd, Separator, Avatar, RowList and LinkOverlay draw their
look from CSS in `@layer components` (`theme.css` brings it), by `data-*` attributes they write with their defaults,
and add no classes of their own: a `className` reaches the element as it is. A skeleton of a component keeps its own
`data-slot` (`badge-skeleton`, `button-skeleton` …) and takes its size from that component's file. LinkOverlay's look
goes by `data-link-overlay`, so `render={<Card />}` keeps the card's slot. `skeletonVariants`, `avatarVariants`,
`separatorVariants`, `rowListVariants` and `linkOverlayVariants` list the axes' values.
