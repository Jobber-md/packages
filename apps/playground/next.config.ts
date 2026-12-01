import type { NextConfig } from 'next';

/*
 * The playground of @jobber-space/components: a page per component, in
 * English only, for local development and for agents' checks. It has no build and no image:
 * it runs under `next dev` only. Turbopack, the React Compiler and
 * Cache Components on, so a component behaves here as it does in an app built so. No i18n: the kit speaks
 * English and takes other texts as props.
 */
const config: NextConfig = {
  reactCompiler: true,
  cacheComponents: true,
  partialPrefetching: true,
  devIndicators: false,
  logging: {
    // The browser's warnings and errors (hydration, ui-sdk's checks), not its console.log.
    browserToTerminal: 'warn',
  },
  allowedDevOrigins: ['*.localhost'],
  experimental: {
    turbopackRustReactCompiler: true,
  },
  // ui-sdk's agent bridge, `window.__uiAgent`, for our QA and development agents.
  instrumentationClientInject: ['./src/lib/dev-agent.ts'],
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
      },
    },
  },
  headers: async () => [
    { source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
  ],
  outputFileTracingRoot: new URL('../..', import.meta.url).pathname,
};

export default config;
