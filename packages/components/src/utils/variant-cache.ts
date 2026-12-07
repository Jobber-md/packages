import type { VariantProps } from './tv.js';

/** What `tv()` returns, as far as the cache reads it. */
type Recipe = ((props?: never) => unknown) & {
  variantKeys: readonly string[];
  defaultVariants: object;
};

/**
 * A recipe's result for each look, made the first time that look is asked for and kept: the
 * same object for the same variants, whether a variant is left out or given as its default.
 * A part that reads its look from a context gets a value that changes only when the look
 * does, so a group's re-render doesn't re-render its children. The key is built from the
 * recipe's own `variantKeys` and `defaultVariants`, so a variant or a value added to the
 * recipe needs nothing here.
 *
 * ```ts
 * const lookOf = variantCache(chipStyles);
 *
 * const look = lookOf({ variant, tone, size });
 * ```
 */
export function variantCache<R extends Recipe>(recipe: R) {
  const cache = new Map<string, ReturnType<R>>();
  // A variant's value is its key in the recipe, a string, or a boolean for a true/false one.
  const defaults = recipe.defaultVariants as Record<string, string | boolean | undefined>;

  return (props: VariantProps<R> = {} as VariantProps<R>): ReturnType<R> => {
    const values = props as Record<string, string | boolean | undefined>;
    const key = recipe.variantKeys
      .map((name) => String(values[name] ?? defaults[name] ?? ''))
      .join(' ');

    let styles = cache.get(key);

    if (!styles) {
      styles = recipe(props as never) as ReturnType<R>;
      cache.set(key, styles);
    }

    return styles;
  };
}
