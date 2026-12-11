/**
 * Joins class names, leaving out the empty ones. The playground's calls only join (a story's
 * classes and the ones its controls pick), so it needs no merging of conflicting utilities: an
 * app that does takes the `cn` package over its own CSS (the components' README).
 */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}
