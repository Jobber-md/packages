/**
 * What an app adds to the kit's own values, for the types alone: a `tone` of its own, and the sizes
 * it gave a family of components. Empty here: `jobber-theme` declares what an app's theme.config
 * holds, and the props take it. An app without one declares what its CSS holds itself:
 *
 * ```ts
 * declare module '@jobber-space/components/theme' {
 *   interface ThemeExtensions {
 *     tone: 'premium';
 *     buttonSize: 'xs' | '2xl';
 *   }
 * }
 * ```
 *
 * The keys are `tone`, `buttonSize` (Button, its skeleton, CopyButton …), `inputSize` (every
 * field), `badgeSize`, `cardSize`, `chipSize`, `tabsSize`, `segmentedControlSize`, `dialogSize`
 * (how wide a Dialog grows), `tableSize`, `dataListSize`, `avatarSize`, `calendarSize`,
 * `iconTileSize`, `progressRingSize` and `statusSize`. A value declared here with no rule in the
 * CSS draws the middle size, or no colours for a tone.
 */
// An interface, and empty, for an app to add to: a type alias can't be.
// oxlint-disable-next-line typescript/no-empty-interface, typescript/no-empty-object-type
export interface ThemeExtensions {}
