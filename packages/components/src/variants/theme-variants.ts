import type { avatarVariants } from '#/components/avatar/avatar-variants.js';
import type { badgeVariants } from '#/components/badge/badge.js';
import type { buttonVariants } from '#/components/button/button-variants.js';
import type { calendarVariants } from '#/components/calendar/calendar-variants.js';
import type { cardVariants } from '#/components/card/card-variants.js';
import type { carouselVariants } from '#/components/carousel/carousel-variants.js';
import type { chartVariants } from '#/components/chart/chart-variants.js';
import type { chipVariants } from '#/components/chip/chip-variants.js';
import type { codeBlockVariants } from '#/components/code-block/code-block-variants.js';
import type { commandTriggerVariants } from '#/components/command-trigger/command-trigger-variants.js';
import type { dataListVariants } from '#/components/data-list/data-list-variants.js';
import type { diagramVariants } from '#/components/diagram/diagram-variants.js';
import type { emptyVariants } from '#/components/empty/empty-variants.js';
import type { iconTileVariants } from '#/components/icon-tile/icon-tile.js';
import type { linkOverlayVariants } from '#/components/link-overlay/link-overlay-variants.js';
import type { messageVariants } from '#/components/message/message-variants.js';
import type { navigationMenuVariants } from '#/components/navigation-menu/navigation-menu-variants.js';
import type { progressRingVariants } from '#/components/progress-ring/progress-ring-variants.js';
import type { radioVariants } from '#/components/radio/radio-variants.js';
import type { rowListVariants } from '#/components/row-list/row-list-variants.js';
import type { sidebarVariants } from '#/components/sidebar/sidebar-variants.js';
import type { skeletonVariants } from '#/components/skeleton/skeleton-variants.js';
import type { statusVariants } from '#/components/status/status.js';
import type { tableVariants } from '#/components/table/table-variants.js';
import type { tabsVariants } from '#/components/tabs/tabs-variants.js';
import type { textLinkVariants } from '#/components/text-link/text-link-variants.js';
import type { toggleGroupVariants } from '#/components/toggle-group/toggle-group-variants.js';
import type { tones } from '#/styles/tone.js';

type Values<Axes extends Record<string, readonly string[]>> = {
  [Axis in keyof Axes]: Axes[Axis][number];
};

/**
 * The values the kit's theme has a look for, by part: an app that keeps the theme for some parts
 * names them in its own `Variants` (`toggleGroup: ThemeVariants['toggleGroup']`), or adds to them.
 */
export type ThemeVariants = {
  tone: (typeof tones)[number];
  avatar: Values<typeof avatarVariants>;
  badge: Omit<Values<typeof badgeVariants>, 'tone'>;
  button: Omit<Values<typeof buttonVariants>, 'tone'>;
  calendar: Values<typeof calendarVariants>;
  card: Values<typeof cardVariants>;
  carousel: Values<typeof carouselVariants>;
  chart: Values<typeof chartVariants>;
  chip: Values<typeof chipVariants>;
  codeBlock: Omit<Values<typeof codeBlockVariants>, 'tone'>;
  commandTrigger: Values<typeof commandTriggerVariants>;
  dataList: Values<typeof dataListVariants>;
  diagram: Omit<Values<typeof diagramVariants>, 'tone' | 'side' | 'position'>;
  empty: Values<typeof emptyVariants>;
  iconTile: Omit<Values<typeof iconTileVariants>, 'tone'>;
  linkOverlay: Values<typeof linkOverlayVariants>;
  message: Values<typeof messageVariants>;
  navigationMenu: Values<typeof navigationMenuVariants>;
  progressRing: Omit<Values<typeof progressRingVariants>, 'tone'>;
  radio: Values<typeof radioVariants>;
  rowList: Values<typeof rowListVariants>;
  sidebar: Omit<Values<typeof sidebarVariants>, 'side' | 'collapsible'>;
  skeleton: Values<typeof skeletonVariants>;
  status: Omit<Values<typeof statusVariants>, 'tone'>;
  table: Values<typeof tableVariants>;
  tabs: Values<typeof tabsVariants>;
  textLink: Values<typeof textLinkVariants>;
  toggleGroup: Values<typeof toggleGroupVariants>;
};
