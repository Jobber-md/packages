/* The type tests stand in an app on the kit's theme: with nothing named, a part takes no variant. */
import type { ThemeVariants } from '@jobber-space/components/variants';

declare module '@jobber-space/components/variants' {
  interface Variants extends ThemeVariants {}
}
