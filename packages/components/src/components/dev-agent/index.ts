/*
 * ui-sdk's agent bridge as `window.__uiAgent`, for `next dev` only: imported
 * by each app's src/lib/dev-agent.ts and nothing else (`no-restricted-imports` in the apps).
 */
export { installDevAgent } from './dev-agent.js';
export type { DevAgent } from './dev-agent.js';
