import createMDX from '@next/mdx';
import type { NextConfig } from 'next';

import { withVariants } from '@jobber-space/components/next';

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
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
      },
      // A document's or an example's source as a string (`src/docs/docs.ts`): the code under
      // an example is its file, and the contents are the document's headings.
      '*.{tsx,mdx}': { condition: { query: '?raw' }, type: 'text' },
    },
  },
  headers: async () => [
    { source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
  ],
  outputFileTracingRoot: new URL('../..', import.meta.url).pathname,
};

/*
 * A component's page may have a document beside its controls, `src/catalog/docs/<slug>.mdx`, its
 * elements drawn by `src/mdx-components.tsx`. No remark or rehype plugins: under Turbopack they
 * take only serializable options, and the headings' ids and the contents come from one function
 * of the playground's (`src/docs/headings.ts`) instead.
 */
const withMDX = createMDX();

// The playground's variants, so that a part takes an axis of its own (a Badge's `rounded`) as a prop.
export default withVariants(withMDX(config), './src/variants.ts');
