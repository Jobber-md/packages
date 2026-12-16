import '@jobber-space/components/theme';

/*
 * What the playground adds to the kit, as an app would: the tone is in the component tokens' page
 * (`themeToCss`), the sizes are in globals.css.
 */
declare module '@jobber-space/components/theme' {
  interface ThemeExtensions {
    tone: 'premium';
    buttonSize: 'xs' | '2xl';
    inputSize: '2xl';
    chipSize: '2xl';
    tabsSize: '2xl';
    segmentedControlSize: '2xl';
    dialogSize: 'xs';
    tableSize: 'xs';
    avatarSize: '2xl';
    iconTileSize: '2xl';
  }
}
