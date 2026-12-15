---
'@jobber-space/components': patch
---

The kit's parts no longer need Tailwind's reset: `styles/base.css` gives each part (`data-slot`) what preflight did, its
box sizing, no browser margin, padding or border, and the text's font in a button. It styles the kit's parts alone,
never the page's elements, and weighs nothing, so an app's own rules win. With Tailwind nothing changes.
