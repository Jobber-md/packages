/*
 * The locales are the project's, never the engine's: `locales` of `"i18n"` in a package.json, which
 * `i18n-messages` writes out as `src/generated/locales.ts`. These read a list of them.
 */

/** Whether `value` is one of `locales`. */
export function hasLocale<Locale extends string>(
  locales: readonly Locale[],
  value: unknown,
): value is Locale {
  return (locales as readonly unknown[]).includes(value);
}

/**
 * The locale of `locales` an `Accept-Language` header asks for: the first one it names, by its
 * weight (`ru-RU;q=0.9`, `ro`), else `undefined`.
 */
export function preferredLocale<Locale extends string>(
  locales: readonly Locale[],
  header: string | null | undefined,
): Locale | undefined {
  const asked = (header ?? '')
    .split(',')
    .map((part, index) => {
      const [range = '', ...parameters] = part.trim().split(';');
      const weight = parameters
        .map((parameter) => /^\s*q=([\d.]+)\s*$/.exec(parameter)?.[1])
        .find(Boolean);

      return {
        code: range.trim().toLowerCase().split('-')[0],
        weight: weight ? Number(weight) : 1,
        index,
      };
    })
    .filter((range) => range.weight > 0)
    .toSorted((a, b) => b.weight - a.weight || a.index - b.index);

  return asked.map((range) => range.code).find((code) => hasLocale(locales, code));
}
