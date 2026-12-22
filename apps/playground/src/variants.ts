/*
 * The playground's own values beside the kit theme's, whose rules are in src/app/variants.css: what
 * a part's axis is declared with replaces the theme's list, so each names it first.
 */
import type { ThemeVariants } from '@jobber-space/components/variants';

declare module '@jobber-space/components/variants' {
  interface Variants {
    tone: ThemeVariants['tone'] | 'premium';
    avatar: { size: ThemeVariants['avatar']['size'] | '2xl' };
    button: { size: ThemeVariants['button']['size'] | 'xs' | '2xl' };
    chip: { size: ThemeVariants['chip']['size'] | '2xl' };
    dialog: { size: ThemeVariants['dialog']['size'] | 'xs' };
    iconTile: { size: ThemeVariants['iconTile']['size'] | '2xl' };
    input: { size: ThemeVariants['input']['size'] | '2xl' };
    segmentedControl: { size: ThemeVariants['segmentedControl']['size'] | '2xl' };
    table: { size: ThemeVariants['table']['size'] | 'xs' };
    tabs: { size: ThemeVariants['tabs']['size'] | '2xl' };
  }
}
