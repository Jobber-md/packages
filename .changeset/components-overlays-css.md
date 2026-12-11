---
'@jobber-space/components': patch
---

HoverCard, Toast, Tour and NavigationMenu are drawn by nested CSS on their slots (`hover-card.css`, `toast.css`, `tour.css`, `navigation-menu.css`), with no classes of the kit on their elements: an app's `className` sits above them by layer. A NavigationMenu trigger's and link's `variant` reaches the element as `data-variant` (`default` written too), and `navigationMenuVariants` lists the values; the trigger's chevron is `navigation-menu-chevron`. A toast's icon carries its type as `data-type`, and a toast's cancel button takes its own slot, `toast-cancel`. The tour's highlight ring and its step's text take `tour-ring` and `tour-text`. The `group/toast` class on a toast is gone.
