import { createLocalStorage, createPreference } from '@jobber-space/components/preferences';

/**
 * The look the page is drawn in, `data-theme` on <html>. `default` is src/app/tokens.css with src/look/ alone;
 * each other one is a file of src/themes/ over them. It is apart from light and dark, which every theme has.
 */
export const playgroundTheme = createPreference({
  values: ['default', 'retro', 'minimal'],
  defaultValue: 'default',
  attribute: 'data-theme',
  global: true,
  // `theme` is taken: the kit's `colorScheme` keeps light or dark there.
  storage: createLocalStorage('playground-theme'),
});
