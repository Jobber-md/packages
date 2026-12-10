---
'@jobber-space/components': patch
'@jobber-space/config': patch
---

`@jobber-space/components/dev-agent` is gone: the kit is the interface, not its tooling. An app that wants ui-sdk's
agent bridge in `next dev` builds it in its own `src/lib/dev-agent.ts` from `createAgent` and `agentTools` of
`@ui-sdk/react/agent` (with `@ui-sdk/react` in its own dependencies, at the kit's version), and still injects that
file from next.config.ts. `devAgentImportPatterns` now guards `@ui-sdk/*/agent` alone.
