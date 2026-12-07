import { popupSurface } from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

// Sizes as CSS variables, set on the sidebar and on the mobile drawer (its panel and its
// <nav>, which keeps them wherever it renders); what is inside reads them, an app's header
// too. Everything in the strip comes from the row's height, so a change to the `control`
// tokens resizes it all:
//   --sidebar-row-height       the menu's items: a control's, md; an app with roomier rows
//                              sets it on its <Sidebar> (--height-control-lg)
//   --sidebar-padding          what a project may set: the padding every row is laid out from
//                              (the sidebar's, its 1px frame included; the drawer's), 12px by
//                              --density otherwise. Read inside as --ui-sidebar-p
//                              (a variable can't default to itself on the same element); the
//                              sidebar's children get the result back as --sidebar-padding,
//                              so an app's header reads it as before
//   --sidebar-item-padding     an item's own, so its icon sits in the middle of a square as
//                              tall as the row: (row - icon) / 2
//   --sidebar-width-collapsed  the icon strip: that square and the padding on both sides
const sizes = [
  '[--sidebar-width:var(--width-sidebar)]',
  '[--ui-sidebar-p:var(--sidebar-padding,calc(--spacing(3)*var(--density)))] *:[--sidebar-padding:var(--ui-sidebar-p)]',
  '[--sidebar-row-height:var(--height-control-sm)]',
  '[--sidebar-item-padding:calc((var(--sidebar-row-height)-var(--size-icon-sm))/2)]',
  '[--sidebar-width-collapsed:calc(var(--sidebar-row-height)+2*var(--ui-sidebar-p))]',
];

// `sidebar-collapsed:` (theme.css) is the icon strip: `data-sidebar="closed"` on <html>, on the
// sidebar and inside it. The mobile drawer is left out of it: it always shows its labels.

// Collapsing changes nothing but the sidebar's width: paddings and heights stay, so every
// icon keeps its place (the sidebar's padding and the item's: a 16px icon in the middle of
// the strip's square) and the strip clips the rest. Text doesn't shrink with it: it keeps its own width,
// the moving edge clips it, and it fades while that happens (`sidebar-fade`). The width moves
// on `sidebar-glide`, and so does what an app moves along with it (utilities/sidebar.css).

export const sidebarStyles = tv({
  slots: {
    // The width is what collapses, the drawer's curve: quick off the mark, no stop at the end.
    // It is a layout animation on purpose: the page has to follow the edge, and its
    // `@container` keeps that work inside the content (under 1ms a frame on a 50-row list).
    // From the tablet up. Its frame's 1px comes off the padding (11px), so everything inside
    // keeps the sizes of a 12px padding: the icons stay centred in the strip, the labels and
    // the company's name keep their widths. The look and the side are variants (below).
    sidebar: [
      sizes,
      'peer/sidebar hidden w-sidebar shrink-0 flex-col gap-2 overflow-hidden',
      'border bg-surface p-[calc(var(--ui-sidebar-p)-1px)]',
      'sidebar-glide transition-[width]',
      'sidebar-collapsed:w-(--sidebar-width-collapsed)',
      'md:flex',
    ],
    sidebarHeader: 'flex shrink-0 flex-col gap-2',
    // The brand (SidebarBrand): its frame stays the same size, transparent unless an app frames
    // it (web's company, a link); in the icon strip the mark, a row's height square, slides
    // under the icons (5px: the frame's border and padding) and fills the strip's square, and
    // the name fades as the edge clips it. Moves on the sidebar's clock (`sidebar-glide`).
    brand: [
      'flex min-w-0 items-center gap-2 rounded-lg border border-transparent p-1 focus-ring',
      'sidebar-glide transition-[border-color,background-color] sidebar-collapsed:border-transparent',
    ],
    brandMark: [
      'flex size-(--sidebar-row-height) shrink-0 *:size-full',
      'sidebar-glide transition-[translate] sidebar-collapsed:-translate-x-[5px] sidebar-collapsed:rtl:translate-x-[5px]',
    ],
    brandName: 'sidebar-fade min-w-0 flex-1 overflow-hidden',
    // As wide as in the open sidebar, so the edge clips the name instead of shortening it:
    // the sidebar's padding on both sides, the mark (a row's height), then the frame's 10px
    // and the gap. Each line of the name truncates.
    brandText: [
      'flex w-[calc(var(--sidebar-width)-2*var(--ui-sidebar-p)-var(--sidebar-row-height)-1.125rem)] flex-col max-md:w-full',
      'text-md font-medium text-neutral *:truncate',
    ],
    // The pages scroll; the bar shows under the pointer, and not at all in the strip.
    // It bleeds over the sidebar's padding, so the bar runs along its edge. Its end padding
    // and the bar's 8px make the sidebar's padding the brand and an app's header have, so the
    // items end level with them. In the strip there is no bar: it is all padding.
    // overflow-y-scroll: Safari keeps no room for a bar on a list that doesn't scroll.
    sidebarContent: [
      '-mx-(--ui-sidebar-p) flex min-h-0 scrollbar-hover flex-1 flex-col gap-4 overflow-x-hidden overflow-y-auto px-(--ui-sidebar-p) pt-2',
      'supports-[selector(::-webkit-scrollbar)]:overflow-y-scroll supports-[selector(::-webkit-scrollbar)]:pe-[calc(var(--ui-sidebar-p)-0.5rem)]',
      'sidebar-collapsed:scrollbar-none sidebar-collapsed:supports-[selector(::-webkit-scrollbar)]:pe-(--ui-sidebar-p)',
    ],
    // The secondary links, at the bottom and quieter.
    sidebarFooter:
      'flex shrink-0 flex-col gap-px border-t border-neutral pt-2 [&_[data-slot=sidebar-nav-item]]:text-neutral-muted [&_[data-slot=sidebar-nav-item]:hover]:text-neutral',
    // The menu's tree (SidebarNav) around the content and the footer: it takes their place
    // in the sidebar's column, so the content still scrolls and the footer stays at the bottom.
    nav: 'flex min-h-0 flex-1 flex-col gap-2',
    // In the strip, where the labels are gone, a line across it parts the sections.
    // It sits in the label's place, so the icons below don't move when it appears.
    group: [
      'relative -mx-(--ui-sidebar-p) flex flex-col px-(--ui-sidebar-p)',
      'not-first:before:absolute not-first:before:inset-x-0 not-first:before:top-0.5 not-first:before:border-t not-first:before:border-neutral not-first:before:opacity-0',
      'not-first:before:transition-opacity not-first:before:duration-normal not-first:before:ease-in-out',
      'sidebar-collapsed:not-first:before:opacity-100',
    ],
    // Its text starts where the items' icons do.
    groupLabel:
      'sidebar-fade px-(--sidebar-item-padding) pb-1 text-xs font-medium text-neutral-muted',
    menu: 'flex flex-col gap-px',
    menuItem: 'relative',
    menuButton: [
      'group/menu-button flex h-(--sidebar-row-height) w-full min-w-0 items-center gap-2 overflow-hidden rounded-md px-(--sidebar-item-padding) text-start text-sm text-neutral',
      '[&_svg]:size-icon-md [&_svg]:shrink-0 [&_svg]:text-neutral-muted',
      'transition-colors duration-fast ease-out',
      // On the sidebar's panel (or the drawer), the content's colours: a row's hover, a chip's rest.
      'hover:bg-neutral-subtle-hover active:bg-neutral-subtle-pressed',
      'data-active:bg-neutral-subtle data-active:font-medium data-active:[&_svg]:text-neutral',
      // A parent whose sub-item is current (SidebarMenuSub's `data-current`), in the strip.
      'sidebar-collapsed:[[data-current]>&]:bg-neutral-subtle sidebar-collapsed:[[data-current]>&]:[&_svg]:text-neutral',
      'disabled:pointer-events-none disabled:opacity-disabled',
      'focus-ring',
    ],
    // Doesn't shrink as the width goes (no ellipsis on the way), the item clips it. The limit
    // is what fits in the open sidebar: its padding, the item's and the icon (the row's
    // height together), and the gap.
    menuLabel: [
      'max-w-[calc(var(--sidebar-width)-2*var(--ui-sidebar-p)-var(--sidebar-row-height)-0.5rem)] shrink-0 overflow-hidden text-ellipsis',
      'max-md:max-w-none max-md:min-w-0 max-md:flex-1 max-md:shrink',
      'sidebar-fade',
    ],
    menuBadge: [
      'min-w-icon-lg ms-auto inline-flex h-5 shrink-0 items-center justify-center rounded-full bg-surface-muted px-1 text-xs font-medium text-neutral tabular-nums',
      'sidebar-fade',
    ],
    // An item with sub-items (SidebarMenuSub): the parent's row, its chevron, the nested
    // list and, in the icon strip, the flyout. `group/menu-sub` for what shows on hover.
    // The parent's button keeps room for the chevron at its end.
    // Two cells on the parent's row, as the Next.js docs' sidebar: the link, and beside it
    // the chevron, a cell of its own (SidebarMenuSub puts it there). Each lights up alone under
    // the pointer; the sub-items' list spans both below. In the icon strip the chevron's
    // cell folds to nothing, so the link keeps its icon where the other items have theirs.
    // The root, the chevron and the list are parts of the menu's tree, with its `data-slot`s.
    menuSub: [
      'group/menu-sub relative grid grid-cols-[minmax(0,1fr)_auto] gap-x-0.5',
      '[&>[data-slot=sidebar-nav-panel]]:col-span-2',
      // No chevron in the strip or in the drawer: no gap for it either.
      'max-md:gap-x-0 sidebar-collapsed:grid-cols-[minmax(0,1fr)_0] sidebar-collapsed:gap-x-0',
    ],
    // The chevron at the end of the row, for the pointer (the keyboard has → and ←): its own
    // cell under it, turning down while the sub-items are open. Gone in the icon strip and
    // in the drawer, where the sub-items are always there.
    menuSubTrigger: [
      // In the row's second cell, whatever its place in the markup; as tall as the parent's
      // row (no height: the grid stretches it), 36px wide.
      'col-start-2 row-start-1 flex w-9 items-center justify-center rounded-md text-neutral-subtle',
      'transition-[color,background-color,opacity,visibility] duration-fast ease-out',
      'hover:bg-neutral-subtle-hover hover:text-neutral active:bg-neutral-subtle-pressed',
      '[&_svg]:size-icon-sm [&_svg]:transition-transform [&_svg]:duration-normal [&_svg]:ease-out data-open:[&_svg]:rotate-90 motion-reduce:[&_svg]:transition-none',
      'max-md:hidden sidebar-collapsed:invisible sidebar-collapsed:opacity-0',
    ],
    // The sub-items under the parent, on a line under its icon (half the row in: the icon's middle).
    // Opens and closes in height (bindPanel measures it); in the icon strip it folds away
    // the same way, so the items below glide up instead of jumping. The sub-items' icons are
    // for the flyout (the same entries): here the line under the parent's icon is enough.
    menuSubPanel: [
      'ms-[calc(var(--sidebar-row-height)/2)] flex flex-col gap-px overflow-hidden border-s border-neutral ps-2 [&_svg]:hidden',
      'h-(--sidebar-nav-panel-height) transition-[height,opacity,visibility] duration-normal ease-out motion-reduce:transition-opacity',
      'data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0',
      'sidebar-collapsed:invisible sidebar-collapsed:h-0 sidebar-collapsed:opacity-0',
      'max-md:h-auto',
    ],
    menuSubItem: 'relative',
    menuSubButton: [
      'flex h-control-md w-full min-w-0 items-center gap-2 overflow-hidden rounded-md px-2 text-start text-sm text-neutral-muted',
      '[&_svg]:size-icon-sm [&_svg]:shrink-0',
      'transition-colors duration-fast ease-out',
      'hover:bg-neutral-subtle-hover hover:text-neutral active:bg-neutral-subtle-pressed',
      'data-active:bg-neutral-subtle data-active:font-medium data-active:text-neutral',
      '*:truncate',
      'focus-ring',
    ],
    // The flyout's caption: the parent's name, quiet, above its entries.
    menuFlyoutLabel: 'px-2 pt-1 pb-1.5 text-xs font-medium text-neutral-subtle',
    // The icon strip's flyout: the parent and its sub-items beside the icon, on hover or
    // focus, instead of the plain tooltip. Fixed, so the strip's overflow doesn't clip it;
    // SidebarMenuSub puts its place in --sidebar-flyout-top and -left, toward the page on either
    // side and in either writing. A group of the menu's tree after the parent: → on the icon
    // goes into it. The `before` bridges the gap to the icon, on both sides, so the pointer can
    // cross it. Not there outside the strip.
    menuFlyout: [
      popupSurface,
      'fixed top-(--sidebar-flyout-top,0) left-(--sidebar-flyout-left,0) z-50 hidden min-w-48 flex-col gap-px p-2',
      'before:absolute before:-inset-x-3 before:inset-y-0',
      // Hidden, it waits for the fade before going invisible; shown, it is visible at once
      // (no visibility in the transition), so a Tab right after the focus reaches it.
      'invisible scale-98 opacity-0 transition-[opacity,scale,visibility] duration-fast ease-out motion-reduce:transition-none',
      'sidebar-collapsed:flex',
      'group-hover/menu-sub:visible group-hover/menu-sub:scale-100 group-hover/menu-sub:opacity-100 group-hover/menu-sub:transition-[opacity,scale] group-hover/menu-sub:duration-normal',
      'group-focus-within/menu-sub:visible group-focus-within/menu-sub:scale-100 group-focus-within/menu-sub:opacity-100 group-focus-within/menu-sub:transition-[opacity,scale]',
      // Escape put it away (sidebarNav, sidebar.core.ts): above hover and focus, hence `!`.
      'group-data-flyout-dismissed/menu-sub:invisible! group-data-flyout-dismissed/menu-sub:opacity-0!',
      '[&_[data-slot=sidebar-nav-item]]:text-md [&_[data-slot=sidebar-nav-item]]:text-neutral',
    ],
    // The page beside the sidebar (SidebarInset), in the shell's row with it: the room the
    // sidebar leaves. The sidebar is in the flow, so the page is as wide as it lets it be at
    // every frame of its fold, with nothing to follow by hand. It scrolls itself, so the
    // sidebar stays where it is while the page moves; `@container` keeps the work of its
    // width changing inside it, and lets the page lay itself out by its own width (`@md:`),
    // not the window's. Beside a sidebar at the end, it comes first in the row.
    inset: [
      '@container relative flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto',
      'data-[side=end]:order-first',
    ],
    // The page's header holds it (each app's AppShellHeader).
    trigger: 'shrink-0',
    // The drawer slides and follows the swipe by itself (`side`: start or end, which ui-sdk
    // turns into an edge); only its size and look change here.
    // Same variants as the drawer's own width, so these win the merge.
    mobilePopup: [
      sizes,
      'overflow-hidden bg-surface',
      'data-[side=left]:w-sidebar data-[side=left]:max-w-[calc(100vw-3rem)]',
      'data-[side=right]:w-sidebar data-[side=right]:max-w-[calc(100vw-3rem)]',
    ],
    // The sizes again: an app sets its row's height on this <nav> (its <Sidebar>), and what
    // derives from it has to be computed here.
    mobileSidebar: [
      sizes,
      'flex min-h-0 flex-1 flex-col gap-2 p-(--ui-sidebar-p)',
      'pt-[max(var(--ui-sidebar-p),env(safe-area-inset-top))] pb-[max(var(--ui-sidebar-p),env(safe-area-inset-bottom))]',
    ],
  },
  variants: {
    /**
     * `floating`: a white panel on the grey page, framed and raised, 8px off its edges.
     * `flush`: against the page's edge, a line between it and the page. What a project may
     * set: --sidebar-radius (--radius-lg otherwise), the floating panel's.
     */
    variant: {
      floating: {
        sidebar: [
          'm-2 border-neutral shadow-raised',
          'rounded-(--ui-sidebar-r) [--ui-sidebar-r:var(--sidebar-radius,theme(--radius-lg))]',
        ],
      },
      flush: { sidebar: 'border-transparent' },
    },
    /** The edge of the page it stands at: the writing's start or end. */
    side: {
      start: {},
      end: {},
    },
    /** `none`: it never folds, so the trigger is the phone's drawer's alone. */
    collapsible: {
      icon: {},
      none: { trigger: 'md:hidden' },
    },
    /**
     * The page beside the sidebar (SidebarInset's `variant`). `flush`: it fills the room edge
     * to edge, on the page's own colour. `inset`: from the tablet up, a framed, raised panel
     * of the surface's colour, 8px off the window's edges and the sidebar's, whichever the
     * sidebar's look; on a phone, where the sidebar is a drawer, the surface fills the screen.
     * What a project may set: --sidebar-inset-radius (--radius-lg otherwise), the panel's.
     */
    insetVariant: {
      flush: {},
      inset: {
        inset: [
          'bg-surface [--ui-sidebar-inset-r:var(--sidebar-inset-radius,theme(--radius-lg))]',
          'md:m-2 md:rounded-(--ui-sidebar-inset-r) md:border md:border-neutral md:shadow-raised',
        ],
      },
    },
  },
  compoundVariants: [
    // The floating panel keeps no margin toward the page beside it: the page has its own.
    { variant: 'floating', side: 'start', class: { sidebar: 'me-0' } },
    { variant: 'floating', side: 'end', class: { sidebar: 'ms-0' } },
    { variant: 'flush', side: 'start', class: { sidebar: 'border-e-neutral' } },
    { variant: 'flush', side: 'end', class: { sidebar: 'border-s-neutral' } },
  ],
  defaultVariants: {
    variant: 'floating',
    side: 'start',
    collapsible: 'icon',
    insetVariant: 'flush',
  },
});
