/*
 * This app's own variants: each value has its rule in look.css or fields.css, and the kit theme's (`solid`,
 * `ghost` …) are none of them. An axis that isn't declared keeps the theme's values for the types,
 * and look.css has one look for all of them.
 */
import '@jobber-space/components/variants';

declare module '@jobber-space/components/variants' {
  interface Variants {
    tone: 'ink' | 'alarm';
    button: { variant: 'block' | 'underlined' };
    field: { orientation: 'ledger' };
    input: { size: 'headline' };
    inputGroup: { surface: 'ledger' };
    message: { align: 'reply' };
    progressRing: { size: 'seal' };
    tabs: { variant: 'notes' };
    textLink: { underline: 'dotted' };
    toggleGroup: { variant: 'tabs' | 'stamps' };
  }
}
