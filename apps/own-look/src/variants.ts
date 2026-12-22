/*
 * This app's own variants: each value has its rule in look.css, and the kit theme's (`solid`,
 * `ghost` …) are none of them. No `size` is declared, since the look has one size.
 */
import '@jobber-space/components/variants';

declare module '@jobber-space/components/variants' {
  interface Variants {
    tone: 'ink' | 'alarm';
    button: { variant: 'block' | 'underlined' };
    toggleGroup: { variant: 'tabs' | 'stamps' };
  }
}
