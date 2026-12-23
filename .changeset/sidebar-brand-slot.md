---
'@jobber-space/components': patch
---

SidebarBrand drawn by a trigger (`<MenuTrigger render={<SidebarBrand … />}>`) keeps its own `data-slot`, `sidebar-brand`,
and with it its look: until now a menu's or a popover's trigger wrote its slot in its place. A `data-slot` passed to it
gives way too, as Button's does.

AudioPlayer's sound button is square again, 36px and not 48, and its icon takes the hover colour, as the skips' do.
