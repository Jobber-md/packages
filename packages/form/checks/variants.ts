/* The type tests stand in an app with names of its own: with nothing named, a part takes no variant. */
import type { VariantValues } from '@jobber-space/components/variants';

declare module '@jobber-space/components/variants' {
  interface Variants extends VariantValues<{
    tone: ['primary', 'danger'];
    'combobox-input': { size: ['sm', 'lg'] };
    field: { layout: ['horizontal', 'responsive'] };
    input: { size: ['sm', 'lg'] };
  }> {}
}
