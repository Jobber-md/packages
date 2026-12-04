import type { RequestConfig } from './request.js';

/*
 * Where `@jobber-space/i18n-next/server` finds the app's locale and zones: each app's next.config.ts aliases
 * `@jobber-space/i18n-next/request-config` to its `src/i18n/request.ts` (`defineRequestConfig`), so this
 * module stands in only where nothing does (outside the app's build) and says so.
 */
const missing = (): never => {
  throw new Error(
    "@jobber-space/i18n-next: no request config. The app's next.config.ts aliases '@jobber-space/i18n-next/request-config' to its src/i18n/request.ts (turbopack.resolveAlias).",
  );
};

const config: RequestConfig = {
  locale: async () => missing(),
  timeZone: {
    get fallback(): string {
      return missing();
    },
  },
  translator: () => missing(),
};

export default config;
