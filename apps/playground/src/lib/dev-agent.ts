/*
 * ui-sdk's agent bridge as `window.__uiAgent`, for our own QA and development agents
 *. next.config.ts injects this file into the browser; the
 * playground runs under `next dev` only, and the check below keeps the bridge out of any other build.
 */
if (process.env.NODE_ENV === 'development') {
  void import('@jobber-space/components/dev-agent').then(({ installDevAgent }) =>
    installDevAgent(),
  );
}
