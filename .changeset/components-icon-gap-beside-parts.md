---
'@jobber-space/components': patch
---

A Button, Chip, Toggle, segmented tab or SegmentedControl's item with an icon, text and one more part
(`<ListFilterIcon /> Filters <Badge>3</Badge>`) has the same gap between all of them: the one before the part was 4px
wider in a Button. An element of an app's own after the text gets the same with a `data-slot` on it. A button whose label
hides on a phone is square by itself, so a smaller padding there (`max-sm:px-2.5`) goes. The codemod to the CSS looks no
longer lists `scrollbar-none` under a variant, which Tailwind has too, nor a SidebarBrand's `mark` already `size-full`.
