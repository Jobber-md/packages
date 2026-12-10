---
'@jobber-space/components': patch
---

Popover and Tooltip are drawn by nested CSS on their slots (`popover.css`, `tooltip.css`), with no classes of the kit on their elements: an app's `className` sits above them by layer. What popups and their lists share is now `@utility` an app can write as classes: `popup-surface`, `in-place-popup`, `anchored-motion`, `sheet-presentation`, `popup-arrow`, `list-row` and the rest (`styles/utilities/popup.css`, `list.css`). A tour's popup, title and description and a chart point's tooltip take slots of their own (`tour-content`, `tour-title`, `tour-description`, `chart-tooltip-content`).
