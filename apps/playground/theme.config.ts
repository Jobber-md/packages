import { defineTheme } from '@jobber-space/components/theme';

/*
 * The playground's own theme, as an app writes one: `jobber-theme` (the `dev` script) turns it into
 * .theme/, whose tailwind.css globals.css imports and whose theme.d.ts gives the types of `tone` and
 * `size`. It only adds to the kit, so a component is seen here in its default look: a tone and the
 * sizes are the component tokens page's examples, the tokens the theme page's.
 */
export default defineTheme({
  tones: { premium: '#7c3aed' },
  sizes: {
    button: {
      xs: {
        height: '1.5rem',
        padding: '0.5rem',
        gap: '0.25rem',
        'font-size': 'var(--text-xs)',
        'line-height': 'var(--text-xs--line-height)',
        'icon-size': 'var(--size-icon-xs)',
      },
      '2xl': {
        height: '3.5rem',
        padding: '1.75rem',
        'font-size': 'var(--text-lg)',
        'line-height': 'var(--text-lg--line-height)',
      },
    },
    input: { '2xl': { height: '3.5rem' } },
    chip: {
      '2xl': {
        height: '3.25rem',
        padding: '1.25rem',
        'font-size': 'var(--text-md)',
        'line-height': 'var(--text-md--line-height)',
      },
    },
    tabs: {
      '2xl': {
        height: '3rem',
        padding: '1.25rem',
        'font-size': 'var(--text-md)',
        'line-height': 'var(--text-md--line-height)',
      },
    },
    segmentedControl: {
      '2xl': {
        height: '3rem',
        padding: '1.25rem',
        'font-size': 'var(--text-md)',
        'line-height': 'var(--text-md--line-height)',
      },
    },
    avatar: {
      '2xl': {
        size: '4.5rem',
        'font-size': 'var(--text-heading-3)',
        'line-height': 'var(--text-heading-3--line-height)',
      },
    },
    iconTile: { '2xl': { size: '4.5rem', 'icon-size': '2.25rem' } },
    dialog: { xs: { width: '19rem' } },
    table: {
      xs: {
        'font-size': 'var(--text-xs)',
        'line-height': 'var(--text-xs--line-height)',
        'row-height': '1.75rem',
        'head-height': '1.75rem',
        'cell-padding-block': '0.25rem',
        // What the kit gives for every size at once, for this one alone.
        'table-head-font-size': 'var(--text-xs)',
        'table-meta-font-size': 'var(--text-xs)',
        'table-fact-font-size': 'var(--text-xs)',
      },
    },
  },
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
