---
'@jobber-space/components': patch
---

`@jobber-space/components/diagram-layout`: `layoutTree`, a tidy tree (Buchheim–Walker) with rows as deep as their deepest node and a parent's leaves in a stack, and `layoutLayered`, a layered layout (Sugiyama) for graphs with cycles, nodes lined up by an anchor. No React: an app places its diagram's nodes without `d3-hierarchy` or `dagre`.
