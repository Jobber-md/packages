---
'@jobber-space/components': patch
---

A disabled Button that renders a link (`<Button disabled render={<Link href="…" />}>`) is out of the Tab order, as a disabled button is. `focusableWhenDisabled` keeps it there.
