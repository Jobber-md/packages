---
'@jobber-space/components': patch
---

Menu and Menubar are drawn by nested CSS on their slots (`menu.css`, `menubar.css`), with no classes of the kit on their elements: an app's `className` sits above them by layer. Their items are `@utility list-row`. A submenu's trigger has its own `data-slot`, `menu-submenu-trigger`, not ui-sdk's `menu-trigger`, which the menu's own trigger and a menubar's have too.
