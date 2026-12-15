---
'@jobber-space/components': patch
---

A Popover or Tooltip that no trigger opened (`defaultOpen`, `open`, a controller) stands against its first trigger, which says it is open (`aria-expanded`, `data-open`) and closes it on the first press. With `defaultOpen` it closed by itself right after the page became interactive. A popover that another trigger of its controller takes over is placed again at once.
