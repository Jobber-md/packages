import { defineTheme } from '@jobber-space/components/theme';

/*
 * The playground's own theme, as an app writes one: `jobber-theme` (the `dev` script) turns it into
 * .theme/, whose tailwind.css globals.css imports. It only adds to the kit, so a component is seen
 * here in its default look: the tokens are the theme page's examples.
 */
export default defineTheme({
  tokens: {
    // Fixed: a colour per scheme.
    'color-promo': { light: '#8a5a00', dark: '#ffd27a' },
    // Computed from the theme, so it follows the company colour picked on the theme page.
    'color-hero': ({ seeds }) => ({
      light: `oklch(from ${seeds.brand} 0.92 calc(c * 0.4) h)`,
      dark: `oklch(from ${seeds.brand} 0.32 calc(c * 0.6) h)`,
    }),
  },
});
