import type { NextConfig } from 'next';

/** It runs under `next dev` only, as the playground does: no build and no deploy. */
const config: NextConfig = {
  reactCompiler: false,
  devIndicators: false,
  outputFileTracingRoot: new URL('../..', import.meta.url).pathname,
};

export default config;
