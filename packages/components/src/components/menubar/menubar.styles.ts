import { tv } from '#/utils/tv.js';

export const menubarStyles = tv({
  // ui-sdk sets data-orientation from the `orientation` prop (default horizontal).
  base: [
    'flex items-center gap-1 border border-neutral bg-surface',
    // What a project may set: --menubar-padding (4px by --density otherwise) and
    // --menubar-radius (--radius-lg otherwise).
    'p-(--ui-menubar-p) [--ui-menubar-p:var(--menubar-padding,calc(--spacing(1)*var(--density)))]',
    'rounded-(--ui-menubar-r) [--ui-menubar-r:var(--menubar-radius,theme(--radius-lg))]',
    'data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch',
  ],
});
