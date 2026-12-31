/** What `withVariants` reads and writes of a Next config, which the kit has no types of. */
export interface TurbopackConfig {
  turbopack?: { resolveAlias?: Record<string, unknown> } | undefined;
}

/** The module every part reads the app's lists from, by the name it imports it under. */
const APP_VARIANTS = '@jobber-space/components/app-variants';

function withAlias<Config extends TurbopackConfig>(config: Config, file: string): Config {
  return {
    ...config,
    turbopack: {
      ...config.turbopack,
      // An alias the app gives itself wins.
      resolveAlias: { [APP_VARIANTS]: file, ...config.turbopack?.resolveAlias },
    },
  };
}

/**
 * The app's next.config.ts told where its lists of variants are, so that an axis of its own is a prop
 * of the part (`<Badge rounded="full">`), as `variant` is. The file, by its path from the app's folder,
 * exports them as `variants`:
 *
 * ```ts
 * // next.config.ts
 * import { withVariants } from '@jobber-space/components/next';
 *
 * export default withVariants(config, './src/variants.ts');
 * ```
 *
 * Types are gone when a page runs, so a part can't tell the app's `rounded` from any other prop by
 * them: it reads the names from the lists, which Turbopack puts in the place of the kit's empty ones.
 * No provider and nothing to register, so server components have them too. An app with no axis of its
 * own needs none of this.
 *
 * The config may be a function of the phase, as Next takes it and as other plugins return it.
 */
export function withVariants<Config extends TurbopackConfig, Args extends unknown[]>(
  config: (...args: Args) => Config | Promise<Config>,
  file: string,
): (...args: Args) => Promise<Config>;
export function withVariants<Config extends TurbopackConfig>(config: Config, file: string): Config;
export function withVariants(
  config: TurbopackConfig | ((...args: unknown[]) => TurbopackConfig | Promise<TurbopackConfig>),
  file: string,
) {
  return typeof config === 'function'
    ? async (...args: unknown[]) => withAlias(await config(...args), file)
    : withAlias(config, file);
}
