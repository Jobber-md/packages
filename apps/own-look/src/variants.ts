/*
 * This app's own variants: each value has its rule in look.css, fields.css or popups.css, and the kit theme's (`solid`,
 * `ghost` …) are none of them. An axis that isn't declared keeps the theme's values for the types,
 * and the look has one rule for all of them.
 */
import '@jobber-space/components/variants';

declare module '@jobber-space/components/variants' {
  interface Variants {
    tone: 'ink' | 'alarm';
    audioPlayer: { variant: 'strip' };
    button: { variant: 'block' | 'underlined' };
    copyButton: { variant: 'word' };
    dialog: { size: 'folio' };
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
